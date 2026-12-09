import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env') })
import express from 'express'
import cors from 'cors'
import multer from 'multer'
import fs from 'node:fs'
import { db } from './db.js'
import authRoutes from './routes/auth.js'
import catalogoRoutes from './routes/catalogo.js'
import descargasRoutes from './routes/descargas.js'
import adminRoutes from './routes/admin.js'
import { CARPETA_UPLOADS } from './middleware/subidas.js'

const app = express()
app.use(cors())
app.use(express.json())

// Evita que proxies o conexiones inactivas cierren el socket a medias
app.use((req, res, next) => {
  res.setHeader('Connection', 'keep-alive')
  next()
})

// Archivos subidos (documentacion, miniaturas, videos)
app.use('/uploads', express.static(CARPETA_UPLOADS))
app.use('/uploads', (req, res) => res.status(404).end())

// Rutas de API
app.get('/api/salud', async (req, res) => {
  try {
    await db.query('SELECT 1')
    res.json({ ok: true, db: 'connected' })
  } catch (err) {
    console.error('Error en /api/salud:', err)
    res.status(503).json({ ok: false, db: 'disconnected' })
  }
})

app.use('/api/auth', authRoutes)
app.use('/api/catalogo', catalogoRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/descargas', descargasRoutes)
app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }))

// Panel y App compilados
const RAIZ = path.resolve(__dirname, '../..')
const DIST_PANEL = path.join(RAIZ, 'panel', 'dist')
const DIST_APP = path.join(RAIZ, 'app', 'dist')

if (fs.existsSync(DIST_PANEL)) {
  app.use('/panel', express.static(DIST_PANEL))
  app.get(['/panel', '/panel/*'], (req, res) => {
    res.sendFile(path.join(DIST_PANEL, 'index.html'))
  })
}

if (fs.existsSync(DIST_APP)) {
  app.use(express.static(DIST_APP))
  app.get('*', (req, res) => {
    res.sendFile(path.join(DIST_APP, 'index.html'))
  })
}

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }))

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const mensajes = {
      LIMIT_FILE_SIZE: `El archivo pesa más de ${process.env.MAX_VIDEO_MB || 500} MB.`,
      LIMIT_UNEXPECTED_FILE: 'Ese tipo de archivo no está permitido.',
    }
    return res.status(400).json({ error: mensajes[err.code] || 'No se pudo subir el archivo.' })
  }
  console.error('Error en Express:', err)
  res.status(500).json({ error: 'Ocurrió un error en el servidor.' })
})

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason)
})

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err)
})

const PORT = Number(process.env.PORT || 4001)

async function iniciarServidor() {
  try {
    await db.query('SELECT 1')
    console.log('Conexión a base de datos verificada.')
  } catch (err) {
    console.error('Advertencia al conectar a la BD al iniciar:', err.message)
  }

  const server = app.listen(PORT, '127.0.0.1', () => {
    console.log(`Reinicio corriendo en http://127.0.0.1:${PORT}`)
    if (fs.existsSync(DIST_APP)) console.log(`  App:   http://127.0.0.1:${PORT}/`)
    if (fs.existsSync(DIST_PANEL)) console.log(`  Panel: http://127.0.0.1:${PORT}/panel/`)
  })
}

iniciarServidor()