import { Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { db } from "../db.js";
import { requiereAdmin } from "../middleware/auth.js";
import { subirArchivos, CARPETA_UPLOADS } from "../middleware/subidas.js";
import { videoParaPanel } from "../utils/formato.js";

const router = Router();
router.use(requiereAdmin);

const SELECT_VIDEO = `
  SELECT v.*, c.nombre AS categoria_nombre, p.nombre AS plan_nombre, p.nivel AS plan_nivel
  FROM videos v
  JOIN categorias c ON c.id = v.categoria_id
  JOIN planes p     ON p.id = v.plan_id
`;

const buscarVideo = async (id) => {
  const [filas] = await db.query(`${SELECT_VIDEO} WHERE v.id = ?`, [id]);
  return filas[0];
};

const borrarArchivo = async (carpeta, nombre) => {
  if (!nombre) return;
  try {
    await fs.unlink(path.join(CARPETA_UPLOADS, carpeta, nombre));
  } catch {
    /* ya no existía */
  }
};

// Si algo falla después de subir, no dejamos archivos huérfanos
const limpiarSubidas = async (req) => {
  await borrarArchivo("videos", req.files?.video?.[0]?.filename);
  await borrarArchivo("miniaturas", req.files?.miniatura?.[0]?.filename);
};

const validar = (b, { nuevo }) => {
  const errores = {};
  if (!b.titulo || b.titulo.trim().length < 3)
    errores.titulo = "Escribe un título de al menos 3 letras.";
  if (!b.descripcion || b.descripcion.trim().length < 10)
    errores.descripcion = "Escribe una descripción de al menos 10 letras.";
  if (!Number(b.categoriaId)) errores.categoriaId = "Elige una categoría.";
  if (!Number(b.planId)) errores.planId = "Elige un plan.";
  if (nuevo && !b.tieneVideo) errores.video = "Sube el archivo de video.";
  if (b.subcategoria && b.subcategoria.trim().length > 150)
    errores.subcategoria = "Máximo 150 letras.";
  return errores;
};

// Campos opcionales nuevos: categoría dentro del módulo y marca de destacado
const subcategoriaDe = (b) =>
  (b.subcategoria ? b.subcategoria.trim() : "") || null;
const destacadoDe = (b) => (b.destacado === "1" ? 1 : 0);

// Planes y categorías para los selects del formulario
router.get("/opciones", async (req, res, next) => {
  try {
    const [planes] = await db.query(
      "SELECT id, clave, nombre, nivel FROM planes ORDER BY nivel",
    );
    const [categorias] = await db.query(
      "SELECT id, slug, nombre FROM categorias ORDER BY orden, nombre",
    );
    res.json({ planes, categorias });
  } catch (err) {
    next(err);
  }
});

router.get("/videos", async (req, res, next) => {
  try {
    const [filas] = await db.query(
      `${SELECT_VIDEO} ORDER BY v.creado_en DESC, v.id DESC`,
    );
    res.json(filas.map(videoParaPanel));
  } catch (err) {
    next(err);
  }
});

router.post("/videos", subirArchivos, async (req, res, next) => {
  const video = req.files?.video?.[0];
  const miniatura = req.files?.miniatura?.[0];
  try {
    const errores = validar(
      { ...req.body, tieneVideo: !!video },
      { nuevo: true },
    );
    if (Object.keys(errores).length) {
      await limpiarSubidas(req);
      return res
        .status(400)
        .json({ error: "Revisa los campos marcados.", errores });
    }
    const publicado = req.body.publicado === "1";
    const [r] = await db.query(
      `INSERT INTO videos (titulo, descripcion, categoria_id, plan_id, archivo, miniatura, duracion_seg, publicado, subcategoria, destacado, publicado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${publicado ? "NOW()" : "NULL"})`,
      [
        req.body.titulo.trim(),
        req.body.descripcion.trim(),
        Number(req.body.categoriaId),
        Number(req.body.planId),
        video.filename,
        miniatura?.filename ?? null,
        Math.round(Number(req.body.duracionSeg) || 0),
        publicado ? 1 : 0,
        subcategoriaDe(req.body),
        destacadoDe(req.body),
      ],
    );
    res.status(201).json(videoParaPanel(await buscarVideo(r.insertId)));
  } catch (err) {
    await limpiarSubidas(req);
    next(err);
  }
});

router.put("/videos/:id", subirArchivos, async (req, res, next) => {
  const video = req.files?.video?.[0];
  const miniatura = req.files?.miniatura?.[0];
  try {
    const actual = await buscarVideo(req.params.id);
    if (!actual) {
      await limpiarSubidas(req);
      return res.status(404).json({ error: "Ese video ya no existe." });
    }
    const errores = validar(req.body, { nuevo: false });
    if (Object.keys(errores).length) {
      await limpiarSubidas(req);
      return res
        .status(400)
        .json({ error: "Revisa los campos marcados.", errores });
    }

    const publicado = req.body.publicado === "1";
    await db.query(
      `UPDATE videos SET titulo = ?, descripcion = ?, categoria_id = ?, plan_id = ?,
         archivo = ?, miniatura = ?, duracion_seg = ?, publicado = ?,
         subcategoria = ?, destacado = ?,
         publicado_en = IF(? = 1 AND publicado_en IS NULL, NOW(), publicado_en)
       WHERE id = ?`,
      [
        req.body.titulo.trim(),
        req.body.descripcion.trim(),
        Number(req.body.categoriaId),
        Number(req.body.planId),
        video ? video.filename : actual.archivo,
        miniatura ? miniatura.filename : actual.miniatura,
        video
          ? Math.round(Number(req.body.duracionSeg) || 0)
          : actual.duracion_seg,
        publicado ? 1 : 0,
        subcategoriaDe(req.body),
        destacadoDe(req.body),
        publicado ? 1 : 0,
        actual.id,
      ],
    );
    if (video) await borrarArchivo("videos", actual.archivo);
    if (miniatura) await borrarArchivo("miniaturas", actual.miniatura);

    res.json(videoParaPanel(await buscarVideo(actual.id)));
  } catch (err) {
    await limpiarSubidas(req);
    next(err);
  }
});

router.patch("/videos/:id/publicado", async (req, res, next) => {
  try {
    const publicado = req.body?.publicado ? 1 : 0;
    const [r] = await db.query(
      `UPDATE videos SET publicado = ?, publicado_en = IF(? = 1 AND publicado_en IS NULL, NOW(), publicado_en) WHERE id = ?`,
      [publicado, publicado, req.params.id],
    );
    if (!r.affectedRows)
      return res.status(404).json({ error: "Ese video ya no existe." });
    res.json(videoParaPanel(await buscarVideo(req.params.id)));
  } catch (err) {
    next(err);
  }
});

router.delete("/videos/:id", async (req, res, next) => {
  try {
    const actual = await buscarVideo(req.params.id);
    if (!actual)
      return res.status(404).json({ error: "Ese video ya no existe." });
    await db.query("DELETE FROM videos WHERE id = ?", [actual.id]);
    await borrarArchivo("videos", actual.archivo);
    await borrarArchivo("miniaturas", actual.miniatura);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const SELECT_TEXTO_PLANO = `
  SELECT tp.*, c.nombre AS categoria_nombre, p.nombre AS plan_nombre, p.nivel AS plan_nivel
  FROM texto_plano tp
  LEFT JOIN categorias c ON c.id = tp.categoria_id
  LEFT JOIN planes p     ON p.id = tp.plan_id
`;

const buscarTextoPlano = async (id) => {
  const [filas] = await db.query(`${SELECT_TEXTO_PLANO} WHERE tp.id = ?`, [id]);
  return filas[0];
};

const parsearContenidoTextoPlano = (rawContenido) => {
  if (!rawContenido) {
    return { descripcion: "", imagenUrl: null, pdfUrl: null };
  }
  try {
    const parsed = JSON.parse(rawContenido);
    if (parsed && typeof parsed === "object") {
      return {
        descripcion: parsed.descripcion || "",
        imagenUrl: parsed.imagenUrl || null,
        pdfUrl: parsed.pdfUrl || null,
      };
    }
  } catch {
    /* contenido de texto plano normal */
  }
  return { descripcion: String(rawContenido), imagenUrl: null, pdfUrl: null };
};

const armarContenidoTextoPlano = ({ descripcion, imagenUrl, pdfUrl }) =>
  JSON.stringify({
    descripcion: descripcion || "",
    imagenUrl: imagenUrl || null,
    pdfUrl: pdfUrl || null,
  });

const textoPlanoParaPanel = (fila) => {
  if (!fila) return null;
  const extra = parsearContenidoTextoPlano(fila.contenido);
  return {
    id: fila.id,
    titulo: fila.titulo,
    descripcion: extra.descripcion,
    contenido: fila.contenido,
    categoriaId: fila.categoria_id,
    categoriaNombre: fila.categoria_nombre || "",
    planId: fila.plan_id,
    planNombre: fila.plan_nombre || "",
    planNivel: fila.plan_nivel ?? 1,
    imagenUrl: extra.imagenUrl,
    pdfUrl: extra.pdfUrl,
    orden: fila.orden,
    estado: fila.estado || "",
    publicado: Boolean(fila.publicado),
    creadoEn: fila.creado_en,
    actualizadoEn: fila.actualizado_en,
  };
};

const limpiarSubidasTextoPlano = async (req) => {
  await borrarArchivo("videos", req.files?.video?.[0]?.filename);
  await borrarArchivo("documentacion", req.files?.imagen?.[0]?.filename);
  await borrarArchivo("documentacion", req.files?.pdf?.[0]?.filename);
};

const validarTextoPlano = (b) => {
  const errores = {};
  if (!b.titulo || b.titulo.trim().length < 3)
    errores.titulo = "Escribe un título de al menos 3 letras.";
  if (!Number(b.categoriaId)) errores.categoriaId = "Elige una categoría.";
  if (!Number(b.planId)) errores.planId = "Elige un plan.";
  if (b.estado && b.estado.trim().length > 40)
    errores.estado = "Estado no válido.";
  return errores;
};

const estadoDe = (b) => (b.estado ? b.estado.trim() : "") || null;

const resolverCategoriaId = async (valor) => {
  if (!valor) return null;
  const num = Number(valor);
  if (Number.isInteger(num) && num > 0) {
    const [rows] = await db.query(
      "SELECT id FROM categorias WHERE id = ? LIMIT 1",
      [num],
    );
    if (rows.length > 0) return rows[0].id;
  }
  const limpio = String(valor).trim().toLowerCase();
  const [rows] = await db.query(
    "SELECT id FROM categorias WHERE LOWER(slug) = ? OR LOWER(nombre) = ? LIMIT 1",
    [limpio, limpio],
  );
  return rows[0]?.id ?? null;
};

const resolverPlanId = async (valor) => {
  if (!valor) return null;
  const num = Number(valor);
  if (Number.isInteger(num) && num > 0) {
    const [rows] = await db.query(
      "SELECT id FROM planes WHERE id = ? LIMIT 1",
      [num],
    );
    if (rows.length > 0) return rows[0].id;
  }
  const limpio = String(valor)
    .trim()
    .toLowerCase()
    .replace(/^plan\s+/, "");
  const [rows] = await db.query(
    "SELECT id FROM planes WHERE LOWER(clave) = ? OR LOWER(nombre) LIKE CONCAT('%', ?, '%') ORDER BY nivel ASC LIMIT 1",
    [limpio, limpio],
  );
  if (rows[0]?.id) return rows[0].id;
  const [fallback] = await db.query(
    "SELECT id FROM planes ORDER BY nivel ASC LIMIT 1",
  );
  return fallback[0]?.id ?? null;
};

router.get("/texto-plano", async (req, res, next) => {
  try {
    const [filas] = await db.query(
      `${SELECT_TEXTO_PLANO} ORDER BY tp.orden ASC, tp.id DESC`,
    );
    res.json(filas.map(textoPlanoParaPanel));
  } catch (err) {
    next(err);
  }
});

router.post("/texto-plano", subirArchivos, async (req, res, next) => {
  const imagen = req.files?.imagen?.[0];
  const pdf = req.files?.pdf?.[0];

  try {
    const categoriaId = await resolverCategoriaId(req.body.categoriaId);
    const planId = await resolverPlanId(req.body.planId);

    const errores = validarTextoPlano({
      ...req.body,
      categoriaId,
      planId,
    });
    if (!imagen && !pdf && !req.body.descripcion?.trim()) {
      errores.imagen = "Sube una imagen o un documento PDF.";
    }
    if (Object.keys(errores).length) {
      await limpiarSubidasTextoPlano(req);
      return res
        .status(400)
        .json({ error: "Revisa los campos marcados.", errores });
    }

    const publicado = req.body.publicado === "1" ? 1 : 0;
    const imagenUrl = imagen
      ? `/uploads/documentacion/${imagen.filename}`
      : null;
    const pdfUrl = pdf ? `/uploads/documentacion/${pdf.filename}` : null;
    const contenidoJson = armarContenidoTextoPlano({
      descripcion: req.body.descripcion ? req.body.descripcion.trim() : "",
      imagenUrl,
      pdfUrl,
    });

    const [r] = await db.query(
      `INSERT INTO texto_plano (categoria_id, plan_id, titulo, contenido, orden, publicado, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        categoriaId,
        planId,
        req.body.titulo.trim(),
        contenidoJson,
        Number(req.body.orden) || 1,
        publicado,
        estadoDe(req.body),
      ],
    );

    const guardado = await buscarTextoPlano(r.insertId);
    if (!guardado) {
      return res.status(201).json({
        id: r.insertId,
        titulo: req.body.titulo.trim(),
        descripcion: req.body.descripcion ? req.body.descripcion.trim() : "",
        categoriaId,
        planId,
        imagenUrl,
        pdfUrl,
        publicado: Boolean(publicado),
      });
    }

    return res.status(201).json(textoPlanoParaPanel(guardado));
  } catch (err) {
    await limpiarSubidasTextoPlano(req);
    next(err);
  }
});

router.put("/texto-plano/:id", subirArchivos, async (req, res, next) => {
  const imagen = req.files?.imagen?.[0];
  const pdf = req.files?.pdf?.[0];

  try {
    const actual = await buscarTextoPlano(req.params.id);
    if (!actual) {
      await limpiarSubidasTextoPlano(req);
      return res.status(404).json({ error: "Ese contenido ya no existe." });
    }

    const categoriaId =
      (await resolverCategoriaId(req.body.categoriaId)) ?? actual.categoria_id;
    const planId = (await resolverPlanId(req.body.planId)) ?? actual.plan_id;

    const errores = validarTextoPlano({
      ...req.body,
      categoriaId,
      planId,
    });
    if (Object.keys(errores).length) {
      await limpiarSubidasTextoPlano(req);
      return res
        .status(400)
        .json({ error: "Revisa los campos marcados.", errores });
    }

    const anterior = parsearContenidoTextoPlano(actual.contenido);
    const nuevaImagenUrl = imagen
      ? `/uploads/documentacion/${imagen.filename}`
      : anterior.imagenUrl;
    const nuevoPdfUrl = pdf
      ? `/uploads/documentacion/${pdf.filename}`
      : anterior.pdfUrl;
    const nuevaDescripcion =
      req.body.descripcion !== undefined
        ? req.body.descripcion.trim()
        : anterior.descripcion;

    const publicado = req.body.publicado === "1" ? 1 : 0;
    const contenidoJson = armarContenidoTextoPlano({
      descripcion: nuevaDescripcion,
      imagenUrl: nuevaImagenUrl,
      pdfUrl: nuevoPdfUrl,
    });

    await db.query(
      `UPDATE texto_plano SET categoria_id = ?, plan_id = ?, titulo = ?,
          contenido = ?, orden = ?, publicado = ?, estado = ?
       WHERE id = ?`,
      [
        categoriaId,
        planId,
        req.body.titulo.trim(),
        contenidoJson,
        Number(req.body.orden) || actual.orden,
        publicado,
        estadoDe(req.body),
        actual.id,
      ],
    );

    if (imagen && anterior.imagenUrl) {
      await borrarArchivo("documentacion", path.basename(anterior.imagenUrl));
    }
    if (pdf && anterior.pdfUrl) {
      await borrarArchivo("documentacion", path.basename(anterior.pdfUrl));
    }

    const actualizado = await buscarTextoPlano(actual.id);
    return res.json(textoPlanoParaPanel(actualizado));
  } catch (err) {
    await limpiarSubidasTextoPlano(req);
    next(err);
  }
});

router.patch("/texto-plano/:id/publicado", async (req, res, next) => {
  try {
    const publicado = req.body?.publicado ? 1 : 0;
    const [r] = await db.query(
      "UPDATE texto_plano SET publicado = ? WHERE id = ?",
      [publicado, req.params.id],
    );
    if (!r.affectedRows)
      return res.status(404).json({ error: "Ese contenido ya no existe." });
    res.json(textoPlanoParaPanel(await buscarTextoPlano(req.params.id)));
  } catch (err) {
    next(err);
  }
});

router.delete("/texto-plano/:id", async (req, res, next) => {
  try {
    const actual = await buscarTextoPlano(req.params.id);
    if (!actual)
      return res.status(404).json({ error: "Ese contenido ya no existe." });
    const anterior = parsearContenidoTextoPlano(actual.contenido);
    await db.query("DELETE FROM texto_plano WHERE id = ?", [actual.id]);
    if (anterior.imagenUrl) {
      await borrarArchivo("documentacion", path.basename(anterior.imagenUrl));
    }
    if (anterior.pdfUrl) {
      await borrarArchivo("documentacion", path.basename(anterior.pdfUrl));
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const buscarDocumentoEstadoPorId = async (id) => {
  const [filas] = await db.query(
    "SELECT * FROM documentos_estado WHERE id = ?",
    [id],
  );
  return filas[0];
};

const documentoEstadoParaPanel = (fila) => {
  if (!fila) return null;
  return {
    id: fila.id,
    estado: fila.estado,
    titulo: fila.titulo,
    archivo: fila.archivo,
    url: `/uploads/documento_estado/${fila.archivo}`,
    publicado: Boolean(fila.publicado),
    actualizadoEn: fila.actualizado_en,
  };
};

router.get("/documentos-estado", async (req, res, next) => {
  try {
    const [filas] = await db.query(
      "SELECT * FROM documentos_estado ORDER BY estado ASC, id DESC",
    );
    res.json(filas.map(documentoEstadoParaPanel));
  } catch (err) {
    next(err);
  }
});

router.post("/documentos-estado", subirArchivos, async (req, res, next) => {
  const doc = req.files?.documento_estado?.[0];
  try {
    const estado = (req.body.estado || "").trim();
    const titulo = (req.body.titulo || "").trim() || `Documento - ${estado}`;
    const publicado = req.body.publicado === "0" ? 0 : 1;

    const errores = {};
    if (!estado) errores.estado = "Elige un estado.";
    if (!doc) errores.documento_estado = "Sube el archivo PDF del estado.";
    if (Object.keys(errores).length) {
      if (doc) await borrarArchivo("documento_estado", doc.filename);
      return res
        .status(400)
        .json({ error: "Revisa los campos marcados.", errores });
    }

    const [r] = await db.query(
      `INSERT INTO documentos_estado (estado, titulo, archivo, publicado)
       VALUES (?, ?, ?, ?)`,
      [estado, titulo, doc.filename, publicado],
    );

    const guardado = await buscarDocumentoEstadoPorId(r.insertId);
    res.status(201).json(documentoEstadoParaPanel(guardado));
  } catch (err) {
    if (doc) await borrarArchivo("documento_estado", doc.filename);
    next(err);
  }
});

router.delete("/documentos-estado/:id", async (req, res, next) => {
  try {
    const actual = await buscarDocumentoEstadoPorId(req.params.id);
    if (!actual)
      return res
        .status(404)
        .json({ error: "Ese documento por estado ya no existe." });
    await db.query("DELETE FROM documentos_estado WHERE id = ?", [actual.id]);
    await borrarArchivo("documento_estado", actual.archivo);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
