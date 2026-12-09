import { Router } from 'express'
import jwt from 'jsonwebtoken'

const router = Router()

// Demo: un solo administrador definido en el .env
router.post('/login', (req, res) => {
  const { usuario, password } = req.body || {}
  if (usuario !== process.env.ADMIN_USER || password !== process.env.ADMIN_PASS) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' })
  }
  const token = jwt.sign({ usuario }, process.env.JWT_SECRET, { expiresIn: '8h' })
  res.json({ token, usuario })
})

export default router
