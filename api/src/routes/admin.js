import { Router } from 'express'
import fs from 'node:fs/promises'
import path from 'node:path'
import { db } from '../db.js'
import { requiereAdmin } from '../middleware/auth.js'
import { subirArchivos, CARPETA_UPLOADS } from '../middleware/subidas.js'
import { videoParaPanel } from '../utils/formato.js'

const router = Router()
router.use(requiereAdmin)

const SELECT_VIDEO = `
  SELECT v.*, c.nombre AS categoria_nombre, p.nombre AS plan_nombre, p.nivel AS plan_nivel
  FROM videos v
  JOIN categorias c ON c.id = v.categoria_id
  JOIN planes p     ON p.id = v.plan_id
`

const buscarVideo = async (id) => {
  const [filas] = await db.query(`${SELECT_VIDEO} WHERE v.id = ?`, [id])
  return filas[0]
}

const borrarArchivo = async (carpeta, nombre) => {
  if (!nombre) return
  try { await fs.unlink(path.join(CARPETA_UPLOADS, carpeta, nombre)) } catch { /* ya no existía */ }
}

const limpiarSubidas = async (req) => {
  await borrarArchivo('videos', req.files?.video?.[0]?.filename)
  await borrarArchivo('miniaturas', req.files?.miniatura?.[0]?.filename)
}

const validar = (b, { nuevo }) => {
  const errores = {}
  if (!b.titulo || b.titulo.trim().length < 3) errores.titulo = 'Escribe un título de al menos 3 letras.'
  if (!b.descripcion || b.descripcion.trim().length < 10) errores.descripcion = 'Escribe una descripción de al menos 10 letras.'
  if (!Number(b.categoriaId)) errores.categoriaId = 'Elige una categoría.'
  if (!Number(b.planId)) errores.planId = 'Elige un plan.'
  if (nuevo && !b.tieneVideo) errores.video = 'Sube el archivo de video.'
  return errores
}

// Planes y categorías para los selects del formulario
router.get('/opciones', async (req, res, next) => {
  try {
    const [planes] = await db.query('SELECT id, clave, nombre, nivel FROM planes ORDER BY nivel')
    const [categorias] = await db.query('SELECT id, slug, nombre FROM categorias ORDER BY orden, nombre')
    res.json({ planes, categorias })
  } catch (err) { next(err) }
})

router.get('/videos', async (req, res, next) => {
  try {
    const [filas] = await db.query(`${SELECT_VIDEO} ORDER BY v.creado_en DESC, v.id DESC`)
    res.json(filas.map(videoParaPanel))
  } catch (err) { next(err) }
})

router.post('/videos', subirArchivos, async (req, res, next) => {
  const video = req.files?.video?.[0]
  const miniatura = req.files?.miniatura?.[0]
  try {
    const errores = validar({ ...req.body, tieneVideo: !!video }, { nuevo: true })
    if (Object.keys(errores).length) {
      await limpiarSubidas(req)
      return res.status(400).json({ error: 'Revisa los campos marcados.', errores })
    }
    const publicado = req.body.publicado === '1'
    const [r] = await db.query(
      `INSERT INTO videos (titulo, descripcion, categoria_id, plan_id, archivo, miniatura, duracion_seg, publicado, publicado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ${publicado ? 'NOW()' : 'NULL'})`,
      [
        req.body.titulo.trim(),
        req.body.descripcion.trim(),
        Number(req.body.categoriaId),
        Number(req.body.planId),
        video.filename,
        miniatura?.filename ?? null,
        Math.round(Number(req.body.duracionSeg) || 0),
        publicado ? 1 : 0,
      ]
    )
    res.status(201).json(videoParaPanel(await buscarVideo(r.insertId)))
  } catch (err) {
    await limpiarSubidas(req)
    next(err)
  }
})

router.put('/videos/:id', subirArchivos, async (req, res, next) => {
  const video = req.files?.video?.[0]
  const miniatura = req.files?.miniatura?.[0]
  try {
    const actual = await buscarVideo(req.params.id)
    if (!actual) {
      await limpiarSubidas(req)
      return res.status(404).json({ error: 'Ese video ya no existe.' })
    }
    const errores = validar(req.body, { nuevo: false })
    if (Object.keys(errores).length) {
      await limpiarSubidas(req)
      return res.status(400).json({ error: 'Revisa los campos marcados.', errores })
    }

    const publicado = req.body.publicado === '1'
    await db.query(
      `UPDATE videos SET titulo = ?, descripcion = ?, categoria_id = ?, plan_id = ?,
         archivo = ?, miniatura = ?, duracion_seg = ?, publicado = ?,
         publicado_en = IF(? = 1 AND publicado_en IS NULL, NOW(), publicado_en)
       WHERE id = ?`,
      [
        req.body.titulo.trim(),
        req.body.descripcion.trim(),
        Number(req.body.categoriaId),
        Number(req.body.planId),
        video ? video.filename : actual.archivo,
        miniatura ? miniatura.filename : actual.miniatura,
        video ? Math.round(Number(req.body.duracionSeg) || 0) : actual.duracion_seg,
        publicado ? 1 : 0,
        publicado ? 1 : 0,
        actual.id,
      ]
    )

    if (video) await borrarArchivo('videos', actual.archivo)
    if (miniatura) await borrarArchivo('miniaturas', actual.miniatura)

    res.json(videoParaPanel(await buscarVideo(actual.id)))
  } catch (err) {
    await limpiarSubidas(req)
    next(err)
  }
})

// Publicar u ocultar sin tocar lo demás
router.patch('/videos/:id/publicado', async (req, res, next) => {
  try {
    const publicado = req.body?.publicado ? 1 : 0
    const [r] = await db.query(
      `UPDATE videos SET publicado = ?, publicado_en = IF(? = 1 AND publicado_en IS NULL, NOW(), publicado_en) WHERE id = ?`,
      [publicado, publicado, req.params.id]
    )
    if (!r.affectedRows) return res.status(404).json({ error: 'Ese video ya no existe.' })
    res.json(videoParaPanel(await buscarVideo(req.params.id)))
  } catch (err) { next(err) }
})

router.delete('/videos/:id', async (req, res, next) => {
  try {
    const actual = await buscarVideo(req.params.id)
    if (!actual) return res.status(404).json({ error: 'Ese video ya no existe.' })
    await db.query('DELETE FROM videos WHERE id = ?', [actual.id])
    await borrarArchivo('videos', actual.archivo)
    await borrarArchivo('miniaturas', actual.miniatura)
    res.json({ ok: true })
  } catch (err) { next(err) }
})

const SELECT_TEXTO_PLANO = `
  SELECT tp.*, c.nombre AS categoria_nombre, p.nombre AS plan_nombre, p.nivel AS plan_nivel
  FROM texto_plano tp
  JOIN categorias c ON c.id = tp.categoria_id
  JOIN planes p     ON p.id = tp.plan_id
`

const buscarTextoPlano = async (id) => {
  const [filas] = await db.query(`${SELECT_TEXTO_PLANO} WHERE tp.id = ?`, [id])
  return filas[0]
}

const textoPlanoParaPanel = (fila) => {
  if (!fila) return null
  return {
    id: fila.id,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    categoriaId: fila.categoria_id,
    categoriaNombre: fila.categoria_nombre,
    planId: fila.plan_id,
    planNombre: fila.plan_nombre,
    planNivel: fila.plan_nivel,
    videoUrl: fila.video ? `/uploads/videos/${fila.video}` : null,
    imagenUrl: fila.imagen ? `/uploads/documentacion/${fila.imagen}` : null,
    pdfUrl: fila.pdf ? `/uploads/documentacion/${fila.pdf}` : null,
    orden: fila.orden,
    publicado: Boolean(fila.publicado),
    publicadoEn: fila.publicado_en,
    creadoEn: fila.creado_en,
  }
}

const limpiarSubidasTextoPlano = async (req) => {
  await borrarArchivo('videos', req.files?.video?.[0]?.filename)
  await borrarArchivo('documentacion', req.files?.imagen?.[0]?.filename)
  await borrarArchivo('documentacion', req.files?.pdf?.[0]?.filename)
}

const validarTextoPlano = (b, { video, imagen, pdf } = {}) => {
  const errores = {}
  if (!b.titulo || b.titulo.trim().length < 3) errores.titulo = 'Escribe un título de al menos 3 letras.'
  if (!Number(b.categoriaId)) errores.categoriaId = 'Elige una categoría.'
  if (!Number(b.planId)) errores.planId = 'Elige un plan.'

  const cantidadArchivos = [video, imagen, pdf].filter(Boolean).length
  if (cantidadArchivos > 1) {
    errores.archivo = 'Solo puedes subir uno: un video, una imagen o un PDF.'
  }
  return errores
}

router.get('/texto-plano', async (req, res, next) => {
  try {
    const [filas] = await db.query(`${SELECT_TEXTO_PLANO} ORDER BY tp.orden ASC, tp.id DESC`)
    res.json(filas.map(textoPlanoParaPanel))
  } catch (err) { next(err) }
})

router.post('/texto-plano', subirArchivos, async (req, res, next) => {
  const video = req.files?.video?.[0]
  const imagen = req.files?.imagen?.[0]
  const pdf = req.files?.pdf?.[0]

  try {
    const errores = validarTextoPlano(req.body, { video, imagen, pdf })
    if (Object.keys(errores).length) {
      await limpiarSubidasTextoPlano(req)
      return res.status(400).json({ error: 'Revisa los campos marcados.', errores })
    }

    const publicado = req.body.publicado === '1'
    const [r] = await db.query(
      `INSERT INTO texto_plano (titulo, descripcion, categoria_id, plan_id, video, imagen, pdf, orden, publicado, publicado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ${publicado ? 'NOW()' : 'NULL'})`,
      [
        req.body.titulo.trim(),
        req.body.descripcion ? req.body.descripcion.trim() : '',
        Number(req.body.categoriaId),
        Number(req.body.planId),
        video?.filename ?? null,
        imagen?.filename ?? null,
        pdf?.filename ?? null,
        Number(req.body.orden) || 1,
        publicado ? 1 : 0,
      ]
    )
    res.status(201).json(textoPlanoParaPanel(await buscarTextoPlano(r.insertId)))
  } catch (err) {
    await limpiarSubidasTextoPlano(req)
    next(err)
  }
})

router.put('/texto-plano/:id', subirArchivos, async (req, res, next) => {
  const video = req.files?.video?.[0]
  const imagen = req.files?.imagen?.[0]
  const pdf = req.files?.pdf?.[0]

  try {
    const actual = await buscarTextoPlano(req.params.id)
    if (!actual) {
      await limpiarSubidasTextoPlano(req)
      return res.status(404).json({ error: 'Ese contenido ya no existe.' })
    }
    const errores = validarTextoPlano(req.body, { video, imagen, pdf })
    if (Object.keys(errores).length) {
      await limpiarSubidasTextoPlano(req)
      return res.status(400).json({ error: 'Revisa los campos marcados.', errores })
    }

    // Si se sube un archivo de un tipo distinto, limpia el archivo anterior que no corresponda
    const nuevoVideo = video ? video.filename : (imagen || pdf ? null : actual.video)
    const nuevaImagen = imagen ? imagen.filename : (video || pdf ? null : actual.imagen)
    const nuevoPdf = pdf ? pdf.filename : (video || imagen ? null : actual.pdf)

    const publicado = req.body.publicado === '1'
    await db.query(
      `UPDATE texto_plano SET titulo = ?, descripcion = ?, categoria_id = ?, plan_id = ?,
          video = ?, imagen = ?, pdf = ?, orden = ?, publicado = ?,
          publicado_en = IF(? = 1 AND publicado_en IS NULL, NOW(), publicado_en)
       WHERE id = ?`,
      [
        req.body.titulo.trim(),
        req.body.descripcion ? req.body.descripcion.trim() : '',
        Number(req.body.categoriaId),
        Number(req.body.planId),
        nuevoVideo,
        nuevaImagen,
        nuevoPdf,
        Number(req.body.orden) || actual.orden,
        publicado ? 1 : 0,
        publicado ? 1 : 0,
        actual.id,
      ]
    )

    if (actual.video && actual.video !== nuevoVideo) await borrarArchivo('videos', actual.video)
    if (actual.imagen && actual.imagen !== nuevaImagen) await borrarArchivo('documentacion', actual.imagen)
    if (actual.pdf && actual.pdf !== nuevoPdf) await borrarArchivo('documentacion', actual.pdf)

    res.json(textoPlanoParaPanel(await buscarTextoPlano(actual.id)))
  } catch (err) {
    await limpiarSubidasTextoPlano(req)
    next(err)
  }
})

router.patch('/texto-plano/:id/publicado', async (req, res, next) => {
  try {
    const publicado = req.body?.publicado ? 1 : 0
    const [r] = await db.query(
      `UPDATE texto_plano SET publicado = ?, publicado_en = IF(? = 1 AND publicado_en IS NULL, NOW(), publicado_en) WHERE id = ?`,
      [publicado, publicado, req.params.id]
    )
    if (!r.affectedRows) return res.status(404).json({ error: 'Ese contenido ya no existe.' })
    res.json(textoPlanoParaPanel(await buscarTextoPlano(req.params.id)))
  } catch (err) { next(err) }
})

router.delete('/texto-plano/:id', async (req, res, next) => {
  try {
    const actual = await buscarTextoPlano(req.params.id)
    if (!actual) return res.status(404).json({ error: 'Ese contenido ya no existe.' })
    await db.query('DELETE FROM texto_plano WHERE id = ?', [actual.id])
    await borrarArchivo('videos', actual.video)
    await borrarArchivo('documentacion', actual.imagen)
    await borrarArchivo('documentacion', actual.pdf)
    res.json({ ok: true })
  } catch (err) { next(err) }
})

export default router