import { Router } from 'express'
import path from 'node:path'
import fs from 'node:fs'
import { CARPETA_UPLOADS } from '../middleware/subidas.js'

const router = Router()

router.get('/:carpeta/:archivo', (req, res) => {
  const carpetasPermitidas = ['documentacion', 'videos', 'miniaturas']
  const { carpeta, archivo } = req.params

  if (!carpetasPermitidas.includes(carpeta)) {
    return res.status(400).json({ error: 'Carpeta no válida' })
  }

  const nombreSeguro = path.basename(archivo)
  const rutaArchivo = path.join(CARPETA_UPLOADS, carpeta, nombreSeguro)

  if (!fs.existsSync(rutaArchivo)) {
    return res.status(404).json({ error: 'Archivo no encontrado' })
  }

  return res.download(rutaArchivo, nombreSeguro)
})

export default router