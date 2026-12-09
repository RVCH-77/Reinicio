import multer from 'multer'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

export const CARPETA_UPLOADS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads')

const almacen = multer.diskStorage({
  destination: (req, file, cb) => {
    const subcarpeta = (file.fieldname === 'video') ? 'videos' : 
                       (file.fieldname === 'miniatura') ? 'miniaturas' : 'documentacion'
    cb(null, path.join(CARPETA_UPLOADS, subcarpeta))
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || 
      (file.fieldname === 'video' ? '.mp4' : file.fieldname === 'pdf' ? '.pdf' : '.jpg')
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`)
  },
})

const filtro = (req, file, cb) => {
  if (file.fieldname === 'video' && file.mimetype.startsWith('video/')) return cb(null, true)
  if (file.fieldname === 'miniatura' && file.mimetype.startsWith('image/')) return cb(null, true)
  if (file.fieldname === 'imagen' && file.mimetype.startsWith('image/')) return cb(null, true)
  if (file.fieldname === 'pdf' && file.mimetype === 'application/pdf') return cb(null, true)
  cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname))
}

export const subirArchivos = multer({
  storage: almacen,
  fileFilter: filtro,
  limits: { fileSize: Number(process.env.MAX_VIDEO_MB || 500) * 1024 * 1024 },
}).fields([
  { name: 'video', maxCount: 1 },
  { name: 'miniatura', maxCount: 1 },
  { name: 'imagen', maxCount: 1 },
  { name: 'pdf', maxCount: 1 },
])