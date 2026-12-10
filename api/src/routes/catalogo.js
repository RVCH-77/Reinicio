import { Router } from 'express'
import { db } from '../db.js'
import { planParaApp, categoriaParaApp, videoParaApp, textoPlanoParaApp } from '../utils/formato.js'

const router = Router()

// Lo que consume la app Reinicio: planes, categorías, videos y la secuencia de texto plano
router.get('/', async (req, res, next) => {
  try {
    const [planes] = await db.query('SELECT * FROM planes ORDER BY nivel')
    const [categorias] = await db.query('SELECT * FROM categorias ORDER BY orden, nombre')
    const [videos] = await db.query(`
      SELECT v.*, c.slug AS categoria_slug, p.clave AS plan_clave
      FROM videos v
      JOIN categorias c ON c.id = v.categoria_id
      JOIN planes p     ON p.id = v.plan_id
      WHERE v.publicado = 1
      ORDER BY v.publicado_en DESC, v.id DESC
    `)
    const [textoPlano] = await db.query(`
      SELECT tp.*, c.slug AS categoria_slug, p.clave AS plan_clave
      FROM texto_plano tp
      JOIN categorias c ON c.id = tp.categoria_id
      JOIN planes p     ON p.id = tp.plan_id
      WHERE tp.publicado = 1
      ORDER BY tp.orden ASC, tp.id DESC
    `)

    let documentosEstado = []
    try {
      const [docsEstado] = await db.query(
        'SELECT id, estado, titulo, archivo, actualizado_en FROM documentos_estado WHERE publicado = 1 ORDER BY estado ASC, id DESC'
      )
      documentosEstado = docsEstado.map((d) => ({
        id: d.id,
        estado: d.estado,
        titulo: d.titulo,
        archivo: d.archivo,
        pdfUrl: d.archivo ? `/uploads/documentacion/${d.archivo}` : null,
      }))
    } catch {
      documentosEstado = []
    }

    res.json({
      planes: planes.map(planParaApp),
      categorias: categorias.map(categoriaParaApp),
      videos: videos.map(videoParaApp),
      textoPlano: textoPlano.map(textoPlanoParaApp),
      documentosEstado,
    })
  } catch (err) {
    next(err)
  }
})

export default router