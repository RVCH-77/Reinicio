// Servicios de suscripción y pagos con tarjeta vía Openpay by BBVA

const BASE_API = (import.meta.env?.VITE_API_URL || "/api").replace(/\/+$/, "");

let scriptsOpenpayPromesa = null;

function cargarScript(src) {
  return new Promise((resolve, reject) => {
    const existente = document.querySelector(`script[src="${src}"]`);
    if (existente) {
      if (existente.dataset.cargado === "1") return resolve();
      existente.addEventListener("load", () => resolve(), { once: true });
      existente.addEventListener("error", () => reject(new Error(`No se pudo cargar ${src}`)), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => {
      script.dataset.cargado = "1";
      resolve();
    };
    script.onerror = () =>
      reject(new Error("No se pudo cargar la librería de pagos de Openpay."));
    document.head.appendChild(script);
  });
}

export async function cargarOpenpaySDK() {
  if (!scriptsOpenpayPromesa) {
    scriptsOpenpayPromesa = cargarScript(
      "https://js.openpay.mx/openpay.v1.min.js",
    )
      .then(() =>
        cargarScript("https://js.openpay.mx/openpay-data.v1.min.js"),
      )
      .catch((err) => {
        scriptsOpenpayPromesa = null;
        throw err;
      });
  }
  await scriptsOpenpayPromesa;
  if (!window.OpenPay) {
    throw new Error("OpenPay SDK no está disponible en el navegador.");
  }
  return window.OpenPay;
}

export async function obtenerConfigOpenpay() {
  let res;
  try {
    res = await fetch(`${BASE_API}/suscripciones/openpay-config`);
  } catch {
    throw new Error("No hay conexión con el servidor.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || "No se pudo obtener la configuración de Openpay.");
  }
  return data;
}

// Tokeniza la tarjeta directamente en Openpay (los datos de tarjeta nunca tocan tu servidor)
export async function tokenizarTarjetaOpenpay({
  merchantId,
  publicKey,
  sandbox = true,
  tarjeta,
}) {
  const OpenPay = await cargarOpenpaySDK();
  OpenPay.setId(merchantId);
  OpenPay.setApiKey(publicKey);
  OpenPay.setSandboxMode(Boolean(sandbox));

  const deviceSessionId =
    OpenPay.deviceData && typeof OpenPay.deviceData.setup === "function"
      ? OpenPay.deviceData.setup()
      : "";

  const [mesRaw = "", anioRaw = ""] = String(tarjeta.vence || "").split("/");
  const payload = {
    card_number: String(tarjeta.numero || "").replace(/\D/g, ""),
    holder_name: String(tarjeta.nombre || "").trim(),
    expiration_year: anioRaw.trim().slice(-2),
    expiration_month: mesRaw.trim().padStart(2, "0"),
    cvv2: String(tarjeta.cvc || "").replace(/\D/g, ""),
  };

  const tokenId = await new Promise((resolve, reject) => {
    OpenPay.token.create(
      payload,
      (response) => {
        const id = response?.data?.id;
        if (!id) {
          reject(new Error("Openpay no devolvió el token de la tarjeta."));
        } else {
          resolve(id);
        }
      },
      (error) => {
        const msg =
          error?.data?.description ||
          error?.message ||
          "Los datos de la tarjeta no son válidos.";
        reject(new Error(msg));
      },
    );
  });

  return { tokenId, deviceSessionId };
}

export async function verificarCuentaExistente({ correo, whatsapp = "" }) {
  const correoLimpio = String(correo || "")
    .trim()
    .toLowerCase();
  const whatsappLimpio = String(whatsapp || "").replace(/\D/g, "");

  if (!correoLimpio && !whatsappLimpio) {
    return { existe: false };
  }

  let res;
  try {
    res = await fetch(`${BASE_API}/suscripciones/verificar-cuenta`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        correo: correoLimpio,
        whatsapp: whatsappLimpio,
      }),
    });
  } catch {
    throw new Error("No hay conexión con el servidor.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data?.error || "No se pudo verificar si la cuenta ya existe.",
    );
  }

  return data;
}

export async function crearSuscripcionOpenpay({
  planId,
  periodo,
  moduloId = "",
  modulosIds = [],
  datosUsuario,
  tarjeta,
}) {
  const cfg = await obtenerConfigOpenpay();
  if (!cfg?.configurado || !cfg?.merchantId || !cfg?.publicKey) {
    throw new Error(
      "Openpay no está configurado en el servidor (falta OPENPAY_MERCHANT_ID, OPENPAY_PUBLIC_KEY u OPENPAY_PRIVATE_KEY en api/.env).",
    );
  }

  const { tokenId, deviceSessionId } = await tokenizarTarjetaOpenpay({
    merchantId: cfg.merchantId,
    publicKey: cfg.publicKey,
    sandbox: cfg.sandbox,
    tarjeta,
  });

  let res;
  try {
    res = await fetch(`${BASE_API}/suscripciones/openpay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        planId,
        periodo,
        moduloId,
        modulosIds,
        datosUsuario,
        tokenId,
        deviceSessionId,
      }),
    });
  } catch {
    throw new Error("No hay conexión con el servidor.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data?.error || "No se pudo procesar tu suscripción con Openpay.",
    );
  }

  return data;
}

export async function cancelarSuscripcionApi(token) {
  if (!token) return { ok: true };
  let res;
  try {
    res = await fetch(`${BASE_API}/suscripciones/cancelar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error("No hay conexión con el servidor.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || "No se pudo cancelar la suscripción.");
  }
  return data;
}

export async function iniciarSesionSuscriptor(correo, password) {
  let res;
  try {
    res = await fetch(`${BASE_API}/suscripciones/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        correo: String(correo || "")
          .trim()
          .toLowerCase(),
        password: String(password || ""),
      }),
    });
  } catch {
    throw new Error("No hay conexión con el servidor.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || "Correo o contraseña incorrectos.");
  }

  return data;
}
