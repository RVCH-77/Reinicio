import jwt from 'jsonwebtoken'

// Protege las rutas del panel: exige "Authorization: Bearer <token>"
export function requiereAdmin(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ')
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Inicia sesión para continuar.' })
  }
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'Tu sesión expiró, vuelve a entrar.' })
  }
}
