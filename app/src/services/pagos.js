// Pagos SIMULADOS con la misma forma que tendría Stripe.
//
// Cuando conectes Stripe de verdad, esta función hará algo así:
//   const res = await fetch('/api/crear-suscripcion', { method: 'POST', body: JSON.stringify({ planId, periodo }) })
//   const { url } = await res.json()   // URL de Stripe Checkout creada en tu backend
//   window.location.href = url
// Los datos de tarjeta NUNCA pasan por tu servidor: los captura Stripe.

const BASE_API = (import.meta.env?.VITE_API_URL || "/api").replace(/\/+$/, "");

export const TARJETA_PRUEBA = "4242 4242 4242 4242";
export const TARJETA_RECHAZADA = "4000 0000 0000 0002";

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

export async function crearSuscripcion({
  planId,
  periodo,
  moduloId = "",
  modulosIds = [],
  datosUsuario,
  tarjeta,
}) {
  const numero = (tarjeta?.numero || "").replace(/\s/g, "");
  if (numero === TARJETA_RECHAZADA.replace(/\s/g, "")) {
    throw new Error(
      "La tarjeta fue rechazada. Prueba con " + TARJETA_PRUEBA + ".",
    );
  }

  let res;
  try {
    res = await fetch(`${BASE_API}/suscripciones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        planId,
        periodo,
        moduloId,
        modulosIds,
        datosUsuario,
        tarjeta: {
          correo: tarjeta?.correo || datosUsuario?.correo,
          nombre: tarjeta?.nombre,
          ultimos4: numero.slice(-4),
        },
      }),
    });
  } catch {
    throw new Error("No hay conexión con el servidor.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || "No se pudo registrar la suscripción.");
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
