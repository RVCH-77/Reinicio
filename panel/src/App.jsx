import { useCallback, useEffect, useState } from 'react'
import Topbar from './components/Topbar'
import Toast from './components/Toast'
import Login from './pages/Login'
import Videos from './pages/Videos'
import { sesion } from './services/api'

export default function App() {
  const [usuario, setUsuario] = useState(sesion.usuario)
  const [avisoLogin, setAvisoLogin] = useState('')
  const [aviso, setAviso] = useState(null)

  // Si el token caduca a media sesión, regresamos al login
  useEffect(() => {
    sesion.alExpirar(() => {
      setAvisoLogin('Tu sesión expiró, vuelve a entrar.')
      setUsuario(null)
    })
  }, [])

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 3200)
    return () => clearTimeout(t)
  }, [aviso])

  const avisar = useCallback((texto, tipo = 'ok') => setAviso({ texto, tipo }), [])

  const cerrarSesion = () => {
    sesion.cerrar()
    setAvisoLogin('')
    setUsuario(null)
  }

  if (!usuario) {
    return <Login aviso={avisoLogin} onEntrar={(u) => { setAvisoLogin(''); setUsuario(u) }} />
  }

  return (
    <div className="panel">
      <Topbar usuario={usuario} onCerrarSesion={cerrarSesion} />
      <main className="panel__contenido">
        <Videos avisar={avisar} />
      </main>
      <Toast aviso={aviso} />
    </div>
  )
}
