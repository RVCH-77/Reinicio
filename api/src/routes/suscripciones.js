import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

const router = Router();
const JWT_SECRETO = process.env.JWT_SECRET || "reinicio-dev-secret";

const openpayMerchantId = () => (process.env.OPENPAY_MERCHANT_ID || "").trim();
const openpayPublicKey = () => (process.env.OPENPAY_PUBLIC_KEY || "").trim();
const openpayPrivateKey = () => (process.env.OPENPAY_PRIVATE_KEY || "").trim();
const openpayEsSandbox = () =>
  String(process.env.OPENPAY_SANDBOX ?? "true").toLowerCase() !== "false";

function openpayBaseUrl() {
  const host = openpayEsSandbox()
    ? "https://sandbox-api.openpay.mx"
    : "https://api.openpay.mx";
  return `${host}/v1/${encodeURIComponent(openpayMerchantId())}`;
}

async function openpayRequest(ruta, opciones = {}) {
  const merchantId = openpayMerchantId();
  const privateKey = openpayPrivateKey();

  if (!merchantId || !privateKey) {
    const err = new Error(
      "Openpay no está configurado por completo en el servidor (revisa OPENPAY_MERCHANT_ID y OPENPAY_PRIVATE_KEY en api/.env).",
    );
    err.status = 503;
    throw err;
  }

  const authBasic = Buffer.from(`${privateKey}:`).toString("base64");
  const res = await fetch(`${openpayBaseUrl()}${ruta}`, {
    ...opciones,
    headers: {
      Authorization: `Basic ${authBasic}`,
      "Content-Type": "application/json",
      ...(opciones.headers || {}),
    },
  });

  if (res.status === 204) return {};

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detalle =
      data?.description ||
      data?.message ||
      `Error HTTP ${res.status} en Openpay.`;
    const err = new Error(detalle);
    err.status = res.status >= 400 && res.status < 500 ? 400 : 502;
    err.openpayData = data;
    throw err;
  }

  return data;
}

function parsearModulos(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function construirRespuestaUsuario(u) {
  return {
    id: u.id,
    nombre: u.nombre,
    correo: u.correo,
    plan_id: u.plan_id,
    plan_clave: u.plan_clave || null,
    modulos_elegidos: parsearModulos(u.modulos_elegidos),
    frecuencia: u.frecuencia || "mensual",
    estado: u.estado,
  };
}

// Garantiza que el plan exista en Openpay y cachea su ID en la tabla planes
async function obtenerOCrearPlanOpenpay(planRow, frecuencia, monto) {
  const columna =
    frecuencia === "anual"
      ? "openpay_plan_anual_id"
      : "openpay_plan_mensual_id";
  const idExistente = planRow[columna];

  if (idExistente) {
    try {
      const planOp = await openpayRequest(
        `/plans/${encodeURIComponent(idExistente)}`,
        { method: "GET" },
      );
      if (planOp?.id && Number(planOp.amount) === Number(monto)) {
        return planOp.id;
      }
    } catch {
      // Si el plan ya no existe en ese ambiente (ej. cambio sandbox/prod), se crea uno nuevo
    }
  }

  const nuevoPlan = await openpayRequest("/plans", {
    method: "POST",
    body: JSON.stringify({
      amount: Number(monto),
      status_after_retry: "cancelled",
      retry_times: 2,
      name: `Reinicio - ${planRow.nombre} (${frecuencia})`,
      repeat_unit: "month",
      repeat_every: frecuencia === "anual" ? 12 : 1,
      trial_days: 0,
      currency: "MXN",
    }),
  });

  await db.query(`UPDATE planes SET \`${columna}\` = ? WHERE id = ?`, [
    nuevoPlan.id,
    planRow.id,
  ]);

  return nuevoPlan.id;
}

// Configuración pública de Openpay para tokenizar tarjeta en el navegador con openpay.js
router.get("/suscripciones/openpay-config", (req, res) => {
  const merchantId = openpayMerchantId();
  const publicKey = openpayPublicKey();
  const privateKey = openpayPrivateKey();

  res.json({
    configurado: Boolean(merchantId && publicKey && privateKey),
    merchantId,
    publicKey,
    sandbox: openpayEsSandbox(),
  });
});

// Verifica si ya existe una cuenta ACTIVA con ese correo o WhatsApp
router.post("/suscripciones/verificar-cuenta", async (req, res) => {
  try {
    const body = req.body || {};
    const correo = String(body.correo || body.email || "")
      .trim()
      .toLowerCase();
    const whatsappLimpio = String(body.whatsapp || body.telefono || "").replace(
      /\D/g,
      "",
    );

    if (!correo && whatsappLimpio.length < 10) {
      return res.json({ existe: false });
    }

    const condiciones = [];
    const params = [];

    if (correo) {
      condiciones.push("LOWER(correo) = ?");
      params.push(correo);
    }

    if (whatsappLimpio.length >= 10) {
      condiciones.push(
        "REPLACE(REPLACE(REPLACE(REPLACE(COALESCE(whatsapp, ''), ' ', ''), '-', ''), '(', ''), ')', '') LIKE ?",
      );
      params.push(`%${whatsappLimpio}`);
    }

    const [rows] = await db.query(
      `SELECT id, correo, whatsapp FROM usuarios_suscripciones
       WHERE estado = 'activa' AND (${condiciones.join(" OR ")})
       LIMIT 1`,
      params,
    );

    if (rows.length > 0) {
      const coincideCorreo =
        correo && String(rows[0].correo || "").trim().toLowerCase() === correo;
      return res.json({
        existe: true,
        error: coincideCorreo
          ? "Ya existe una cuenta registrada con este correo electrónico."
          : "Ya existe una cuenta registrada con este número de WhatsApp.",
      });
    }

    return res.json({ existe: false });
  } catch (err) {
    console.error("Error al verificar cuenta existente:", err);
    return res
      .status(500)
      .json({ error: "Error interno al verificar la cuenta." });
  }
});

// Crea cliente, asocia tarjeta tokenizada y activa suscripción recurrente en Openpay by BBVA
router.post("/suscripciones/openpay", async (req, res) => {
  try {
    const body = req.body || {};
    const u =
      body.datosUsuario && typeof body.datosUsuario === "object"
        ? body.datosUsuario
        : body;

    const nombre = String(u.nombre || body.nombre || "").trim();
    const edadRaw = u.edad ?? body.edad;
    const edad =
      edadRaw !== undefined && edadRaw !== "" && edadRaw !== null
        ? Number(edadRaw)
        : null;
    const ciudadRaw = u.ciudad ?? body.ciudad;
    const ciudad = ciudadRaw ? String(ciudadRaw).trim() : null;
    const correo = String(
      u.correo || u.email || body.correo || body.email || "",
    )
      .trim()
      .toLowerCase();
    const passwordRaw = String(
      u.password || u.contrasena || body.password || body.contrasena || "",
    ).trim();
    const whatsappRaw = u.whatsapp ?? body.whatsapp;
    const whatsapp = whatsappRaw ? String(whatsappRaw).trim() : null;
    const motivo = u.motivo || u.por_que_estas_aqui || body.motivo || null;
    const canalOrigen =
      u.canal_origen ||
      u.comoSeEntero ||
      u.como_te_enteraste ||
      body.canal_origen ||
      null;
    const ocupacionRaw =
      u.ocupacion ?? u.dedicacion ?? u.a_que_te_dedicas ?? body.ocupacion;
    const ocupacion = ocupacionRaw ? String(ocupacionRaw).trim() : null;

    const tokenId = String(body.tokenId || body.token_id || "").trim();
    const deviceSessionId = String(
      body.deviceSessionId || body.device_session_id || "",
    ).trim();

    const periodoRaw = String(body.periodo || body.frecuencia || "mensual")
      .trim()
      .toLowerCase();
    const frecuencia = periodoRaw === "anual" ? "anual" : "mensual";

    if (!nombre || !correo || !passwordRaw) {
      return res
        .status(400)
        .json({ error: "Nombre, correo y contraseña obligatorios." });
    }

    if (!tokenId) {
      return res
        .status(400)
        .json({ error: "No se recibió el token de la tarjeta de Openpay." });
    }

    let planId = body.plan_id ? Number(body.plan_id) : null;
    const planClave = String(body.plan_clave || body.planId || body.plan || "")
      .trim()
      .toLowerCase();

    let planRow = null;
    if (!planId && planClave) {
      const [planesRows] = await db.query(
        "SELECT * FROM planes WHERE LOWER(clave) = ? LIMIT 1",
        [planClave],
      );
      planRow = planesRows[0] || null;
    } else if (planId) {
      const [planesRows] = await db.query(
        "SELECT * FROM planes WHERE id = ? LIMIT 1",
        [planId],
      );
      planRow = planesRows[0] || null;
    }

    if (!planRow) {
      return res.status(400).json({ error: "Plan seleccionado no válido." });
    }

    planId = planRow.id;
    const monto =
      frecuencia === "anual"
        ? Number(planRow.precio_anual)
        : Number(planRow.precio_mensual);

    if (!Number.isFinite(monto) || monto <= 0) {
      return res.status(400).json({ error: "El monto del plan no es válido." });
    }

    const [existentes] = await db.query(
      "SELECT id, estado FROM usuarios_suscripciones WHERE correo = ? LIMIT 1",
      [correo],
    );

    if (existentes.length > 0 && existentes[0].estado === "activa") {
      return res.status(409).json({
        error: "Ya existe una cuenta activa con este correo electrónico.",
      });
    }

    // 1. Asegurar el plan recurrente en Openpay
    const openpayPlanId = await obtenerOCrearPlanOpenpay(
      planRow,
      frecuencia,
      monto,
    );

    // 2. Crear cliente en Openpay
    const customer = await openpayRequest("/customers", {
      method: "POST",
      body: JSON.stringify({
        name: nombre,
        email: correo,
        phone_number: whatsapp ? whatsapp.replace(/\D/g, "").slice(-10) : undefined,
        requires_account: false,
      }),
    });

    // 3. Asociar tarjeta tokenizada al cliente
    const card = await openpayRequest(
      `/customers/${encodeURIComponent(customer.id)}/cards`,
      {
        method: "POST",
        body: JSON.stringify({
          token_id: tokenId,
          device_session_id: deviceSessionId || undefined,
        }),
      },
    );

    // 4. Crear suscripción recurrente (realiza el primer cobro inmediato)
    const subscription = await openpayRequest(
      `/customers/${encodeURIComponent(customer.id)}/subscriptions`,
      {
        method: "POST",
        body: JSON.stringify({
          plan_id: openpayPlanId,
          card_id: card.id,
        }),
      },
    );

    const openpayStatus = String(subscription?.status || "active").toLowerCase();
    const estadoLocal =
      openpayStatus === "active" || openpayStatus === "trial"
        ? "activa"
        : openpayStatus === "cancelled"
          ? "cancelada"
          : "pendiente";

    const modulosCrudos = Array.isArray(body.modulosIds)
      ? body.modulosIds
      : Array.isArray(body.modulos)
        ? body.modulos
        : body.moduloId
          ? [body.moduloId]
          : [];
    const modulosElegidos = [
      ...new Set(
        modulosCrudos
          .map((m) => String(m || "").trim().toLowerCase())
          .filter(Boolean),
      ),
    ];
    const modulosJson =
      modulosElegidos.length > 0 ? JSON.stringify(modulosElegidos) : null;

    const passwordHash = await bcrypt.hash(passwordRaw, 10);
    let subId;

    if (existentes.length > 0) {
      subId = existentes[0].id;
      await db.query(
        `UPDATE usuarios_suscripciones
         SET nombre = ?, edad = ?, ciudad = ?, password_hash = ?, whatsapp = ?,
             motivo = ?, canal_origen = ?, ocupacion = ?, plan_id = ?,
             modulos_elegidos = ?, frecuencia = ?, monto = ?, estado = ?,
             openpay_customer_id = ?, openpay_subscription_id = ?, openpay_status = ?
         WHERE id = ?`,
        [
          nombre,
          edad,
          ciudad,
          passwordHash,
          whatsapp,
          motivo,
          canalOrigen,
          ocupacion,
          planId,
          modulosJson,
          frecuencia,
          monto,
          estadoLocal,
          customer.id,
          subscription.id,
          openpayStatus,
          subId,
        ],
      );
    } else {
      const [result] = await db.query(
        `INSERT INTO usuarios_suscripciones (
          nombre, edad, ciudad, correo, password_hash, whatsapp,
          motivo, canal_origen, ocupacion, plan_id, modulos_elegidos,
          frecuencia, monto, estado,
          openpay_customer_id, openpay_subscription_id, openpay_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          nombre,
          edad,
          ciudad,
          correo,
          passwordHash,
          whatsapp,
          motivo,
          canalOrigen,
          ocupacion,
          planId,
          modulosJson,
          frecuencia,
          monto,
          estadoLocal,
          customer.id,
          subscription.id,
          openpayStatus,
        ],
      );
      subId = result.insertId;
    }

    const token = jwt.sign(
      { id: subId, correo, tipo: "suscriptor" },
      JWT_SECRETO,
      { expiresIn: "7d" },
    );

    return res.status(201).json({
      id: subId,
      nombre,
      correo,
      plan_id: planId,
      plan_clave: planRow.clave,
      modulosComprados: modulosElegidos,
      frecuencia,
      monto,
      estado: estadoLocal,
      openpay_subscription_id: subscription.id,
      openpay_status: openpayStatus,
      token,
    });
  } catch (err) {
    console.error("Error al procesar suscripción Openpay:", err);
    return res.status(err.status || 500).json({
      error:
        err.message ||
        "No se pudo procesar el pago con Openpay. Verifica los datos de tu tarjeta.",
    });
  }
});

// Webhook de Openpay (verificación y eventos de cobros/suscripciones)
router.post("/suscripciones/openpay/webhook", async (req, res) => {
  try {
    const evento = req.body || {};
    if (evento.type === "verification" && evento.verification_code) {
      console.log(
        "Openpay Webhook verification_code:",
        evento.verification_code,
      );
      return res.status(200).json({ ok: true });
    }

    const tx = evento.transaction || {};
    const subIdOp = tx.subscription_id || evento.subscription_id || null;

    if (subIdOp) {
      if (
        evento.type === "subscription.charge.failed" ||
        tx.status === "failed"
      ) {
        await db.query(
          "UPDATE usuarios_suscripciones SET estado = 'vencida', openpay_status = 'unpaid' WHERE openpay_subscription_id = ?",
          [subIdOp],
        );
      } else if (
        evento.type === "charge.succeeded" ||
        tx.status === "completed"
      ) {
        await db.query(
          "UPDATE usuarios_suscripciones SET estado = 'activa', openpay_status = 'active' WHERE openpay_subscription_id = ?",
          [subIdOp],
        );
      }
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Error en webhook Openpay:", err.message);
    return res.status(200).json({ ok: true });
  }
});

// Cancela la suscripción del usuario autenticado (también en Openpay)
router.post("/suscripciones/cancelar", async (req, res) => {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
    if (!token) {
      return res.status(401).json({ error: "Sesión requerida." });
    }

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRETO);
    } catch {
      return res.status(401).json({ error: "Sesión inválida o expirada." });
    }

    const [rows] = await db.query(
      "SELECT id, openpay_customer_id, openpay_subscription_id FROM usuarios_suscripciones WHERE id = ? LIMIT 1",
      [payload.id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Suscripción no encontrada." });
    }

    const { id, openpay_customer_id: custId, openpay_subscription_id: subOpId } =
      rows[0];

    if (custId && subOpId && openpayMerchantId() && openpayPrivateKey()) {
      try {
        await openpayRequest(
          `/customers/${encodeURIComponent(custId)}/subscriptions/${encodeURIComponent(subOpId)}`,
          { method: "DELETE" },
        );
      } catch (err) {
        console.error(
          "No se pudo cancelar en Openpay (se cancelará localmente):",
          err.message,
        );
      }
    }

    await db.query(
      "UPDATE usuarios_suscripciones SET estado = 'cancelada', openpay_status = 'cancelled' WHERE id = ?",
      [id],
    );

    return res.json({ ok: true, estado: "cancelada" });
  } catch (err) {
    console.error("Error al cancelar suscripción:", err);
    return res
      .status(500)
      .json({ error: "Error interno al cancelar la suscripción." });
  }
});

// Login de suscriptor
router.post("/suscripciones/login", async (req, res) => {
  try {
    const body = req.body || {};
    const correo = String(body.correo || body.email || "")
      .trim()
      .toLowerCase();
    const passwordRaw = String(body.password || body.contrasena || "").trim();

    if (!correo || !passwordRaw) {
      return res.status(400).json({ error: "Correo y contraseña requeridos." });
    }

    const [rows] = await db.query(
      `SELECT u.id, u.nombre, u.correo, u.password_hash, u.plan_id, u.modulos_elegidos,
              u.frecuencia, u.estado, p.clave AS plan_clave
       FROM usuarios_suscripciones u
       LEFT JOIN planes p ON p.id = u.plan_id
       WHERE u.correo = ?
       LIMIT 1`,
      [correo],
    );

    if (rows.length === 0) {
      return res
        .status(401)
        .json({ error: "Correo o contraseña incorrectos." });
    }

    const usuario = rows[0];
    const valida = await bcrypt.compare(passwordRaw, usuario.password_hash);
    if (!valida) {
      return res
        .status(401)
        .json({ error: "Correo o contraseña incorrectos." });
    }

    if (usuario.estado !== "activa") {
      return res.status(403).json({
        error:
          usuario.estado === "cancelada"
            ? "Tu suscripción está cancelada. Elige un plan para reactivarla."
            : "Tu suscripción no está activa. Verifica tu método de pago.",
      });
    }

    const token = jwt.sign(
      { id: usuario.id, correo: usuario.correo, tipo: "suscriptor" },
      JWT_SECRETO,
      { expiresIn: "7d" },
    );

    return res.json({
      token,
      usuario: construirRespuestaUsuario(usuario),
    });
  } catch (err) {
    console.error("Error en login de suscriptor:", err);
    return res.status(500).json({ error: "Error interno al iniciar sesión." });
  }
});

export default router;
