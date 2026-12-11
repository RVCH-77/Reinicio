import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

const router = Router();
const JWT_SECRETO = process.env.JWT_SECRET || "reinicio-dev-secret";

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
      `SELECT id, correo, whatsapp FROM usuarios_suscripciones WHERE ${condiciones.join(" OR ")} LIMIT 1`,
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

router.post("/suscripciones", async (req, res) => {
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

    const periodoRaw = String(body.periodo || body.frecuencia || "mensual")
      .trim()
      .toLowerCase();
    const frecuencia = periodoRaw === "anual" ? "anual" : "mensual";

    if (!nombre || !correo || !passwordRaw) {
      return res
        .status(400)
        .json({ error: "Nombre, correo y contraseña obligatorios." });
    }

    let planId = body.plan_id ? Number(body.plan_id) : null;
    const planClave = String(body.plan_clave || body.planId || body.plan || "")
      .trim()
      .toLowerCase();
    let monto = 0;

    if (!planId && planClave) {
      const [planesRows] = await db.query(
        "SELECT id, precio_mensual, precio_anual FROM planes WHERE LOWER(clave) = ? LIMIT 1",
        [planClave],
      );
      if (planesRows.length > 0) {
        planId = planesRows[0].id;
        monto =
          frecuencia === "anual"
            ? Number(planesRows[0].precio_anual)
            : Number(planesRows[0].precio_mensual);
      }
    } else if (planId) {
      const [planesRows] = await db.query(
        "SELECT precio_mensual, precio_anual FROM planes WHERE id = ? LIMIT 1",
        [planId],
      );
      if (planesRows.length > 0) {
        monto =
          frecuencia === "anual"
            ? Number(planesRows[0].precio_anual)
            : Number(planesRows[0].precio_mensual);
      }
    }

    if (Number.isNaN(monto)) {
      monto = 0;
    }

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

    const [existente] = await db.query(
      "SELECT id FROM usuarios_suscripciones WHERE correo = ? LIMIT 1",
      [correo],
    );
    if (existente.length > 0) {
      return res.status(409).json({
        error: "Ya existe una cuenta registrada con este correo electrónico.",
      });
    }

    const passwordHash = await bcrypt.hash(passwordRaw, 10);

    const [result] = await db.query(
      `INSERT INTO usuarios_suscripciones (
        nombre, edad, ciudad, correo, password_hash, whatsapp,
        motivo, canal_origen, ocupacion, plan_id, modulos_elegidos, frecuencia, monto, estado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'activa')`,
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
      ],
    );

    const token = jwt.sign(
      { id: result.insertId, correo, tipo: "suscriptor" },
      JWT_SECRETO,
      { expiresIn: "7d" },
    );

    return res.status(201).json({
      id: result.insertId,
      nombre,
      correo,
      plan_id: planId,
      modulosComprados: modulosElegidos,
      frecuencia,
      monto,
      estado: "activa",
      token,
    });
  } catch (err) {
    console.error("Error al crear suscripción:", err);
    return res
      .status(500)
      .json({ error: "Error interno al guardar la suscripción." });
  }
});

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
      `SELECT u.id, u.nombre, u.correo, u.password_hash, u.plan_id, u.modulos_elegidos, u.frecuencia, u.estado,
              p.clave AS plan_clave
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

    let modulosElegidos = [];
    if (usuario.modulos_elegidos) {
      try {
        const parsed = JSON.parse(usuario.modulos_elegidos);
        if (Array.isArray(parsed)) modulosElegidos = parsed;
      } catch {
        modulosElegidos = [];
      }
    }

    const token = jwt.sign(
      { id: usuario.id, correo: usuario.correo, tipo: "suscriptor" },
      JWT_SECRETO,
      { expiresIn: "7d" },
    );

    return res.json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        plan_id: usuario.plan_id,
        plan_clave: usuario.plan_clave || null,
        modulos_elegidos: modulosElegidos,
        frecuencia: usuario.frecuencia || "mensual",
        estado: usuario.estado,
      },
    });
  } catch (err) {
    console.error("Error en login de suscriptor:", err);
    return res.status(500).json({ error: "Error interno al iniciar sesión." });
  }
});

export default router;
