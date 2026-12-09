import { useEffect, useRef, useState } from 'react'
import { User, CreditCard, XCircle, LogOut, UserCog } from 'lucide-react'
import Modal from './Modal'
import { buscarPlan } from '../utils/acceso'

const MOTIVOS_ESTAR_AQUI = [
  'Terminé con mi pareja actual',
  'Me terminó mi pareja actual',
  'Estoy pensando en terminar con mi pareja actual',
  'Quiero recuperar a mi pareja actual',
  'Quiero recuperarme y/o aprender a estar solo',
]

const CANALES_ENTERARSE = [
  'TikTok',
  'Instagram',
  'Facebook',
  'YouTube',
  'Espectaculares',
  'Recomendación',
]

const PERFIL_INICIAL = {
  nombre: '',
  edad: '',
  ciudad: '',
  usuario: '',
  correo: '',
  whatsapp: '',
  datosBancarios: '',
  motivo: '',
  comoSeEntero: '',
  dedicacion: '',
}

export default function MenuUsuario({ suscripcion, onIrPlanes, onCancelar, onCerrarSesion }) {
  const [abierto, setAbierto] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [perfilAbierto, setPerfilAbierto] = useState(false)
  const [guardadoOk, setGuardadoOk] = useState(false)
  const [perfil, setPerfil] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('reinicio_perfil') || 'null')
      return saved ? { ...PERFIL_INICIAL, ...saved } : PERFIL_INICIAL
    } catch {
      return PERFIL_INICIAL
    }
  })

  const ref = useRef(null)

  useEffect(() => {
    if (!abierto) return
    const fuera = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setAbierto(false)
        setConfirmando(false)
      }
    }
    document.addEventListener('mousedown', fuera)
    return () => document.removeEventListener('mousedown', fuera)
  }, [abierto])

  const plan = suscripcion ? buscarPlan(suscripcion.planId) : null
  const cerrar = () => {
    setAbierto(false)
    setConfirmando(false)
  }

  const cambiarCampo = (campo, valor) => {
    setGuardadoOk(false)
    setPerfil((prev) => ({ ...prev, [campo]: valor }))
  }

  const guardarPerfil = (e) => {
    e.preventDefault()
    localStorage.setItem('reinicio_perfil', JSON.stringify(perfil))
    setGuardadoOk(true)
  }

  return (
    <div className="menu-usuario" ref={ref}>
      <button
        className="avatar"
        onClick={() => setAbierto((v) => !v)}
        aria-label="Mi cuenta"
        aria-expanded={abierto}
      >
        <User size={34} fill="currentColor" strokeWidth={0} />
      </button>

      {abierto && (
        <div className="desplegable desplegable--derecha" role="menu">
          <div className="desplegable__info">
            <strong>{perfil.nombre || 'Mi cuenta'}</strong>
            <span>{plan ? `${plan.nombre}, pago ${suscripcion.periodo}` : 'Sin plan activo'}</span>
          </div>

          <button
            className="desplegable__item"
            role="menuitem"
            onClick={() => {
              cerrar()
              setPerfilAbierto(true)
            }}
          >
            <UserCog size={18} /> Mi perfil y datos
          </button>

          <button
            className="desplegable__item"
            role="menuitem"
            onClick={() => {
              cerrar()
              onIrPlanes()
            }}
          >
            <CreditCard size={18} /> {plan ? 'Cambiar plan' : 'Ver planes'}
          </button>

          {plan && !confirmando && (
            <button className="desplegable__item" role="menuitem" onClick={() => setConfirmando(true)}>
              <XCircle size={18} /> Cancelar suscripción
            </button>
          )}

          {plan && confirmando && (
            <button
              className="desplegable__item desplegable__item--peligro"
              role="menuitem"
              onClick={() => {
                cerrar()
                onCancelar()
              }}
            >
              <XCircle size={18} /> Sí, cancelar mi plan
            </button>
          )}

          <button
            className="desplegable__item"
            role="menuitem"
            onClick={() => {
              cerrar()
              onCerrarSesion()
            }}
          >
            <LogOut size={18} /> Cerrar sesión
          </button>
        </div>
      )}

      {perfilAbierto && (
        <Modal titulo="Perfil de usuario" onCerrar={() => setPerfilAbierto(false)} ancho={560}>
          <form onSubmit={guardarPerfil} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.88rem' }}>
                Nombre
                <input
                  value={perfil.nombre}
                  onChange={(e) => cambiarCampo('nombre', e.target.value)}
                  style={{ padding: '0.5rem', borderRadius: '8px', background: '#161616', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.88rem' }}>
                Edad
                <input
                  type="number"
                  value={perfil.edad}
                  onChange={(e) => cambiarCampo('edad', e.target.value)}
                  style={{ padding: '0.5rem', borderRadius: '8px', background: '#161616', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.88rem' }}>
                Ciudad
                <input
                  value={perfil.ciudad}
                  onChange={(e) => cambiarCampo('ciudad', e.target.value)}
                  style={{ padding: '0.5rem', borderRadius: '8px', background: '#161616', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.88rem' }}>
                Usuario
                <input
                  value={perfil.usuario}
                  onChange={(e) => cambiarCampo('usuario', e.target.value)}
                  style={{ padding: '0.5rem', borderRadius: '8px', background: '#161616', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.88rem' }}>
                Correo electrónico
                <input
                  type="email"
                  value={perfil.correo}
                  onChange={(e) => cambiarCampo('correo', e.target.value)}
                  style={{ padding: '0.5rem', borderRadius: '8px', background: '#161616', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.88rem' }}>
                WhatsApp
                <input
                  value={perfil.whatsapp}
                  onChange={(e) => cambiarCampo('whatsapp', e.target.value)}
                  style={{ padding: '0.5rem', borderRadius: '8px', background: '#161616', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
                />
              </label>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.88rem' }}>
              Datos bancarios
              <input
                value={perfil.datosBancarios}
                onChange={(e) => cambiarCampo('datosBancarios', e.target.value)}
                placeholder="CLABE o referencia de pago"
                style={{ padding: '0.5rem', borderRadius: '8px', background: '#161616', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.88rem' }}>
              ¿Por qué estás aquí?
              <select
                value={perfil.motivo}
                onChange={(e) => cambiarCampo('motivo', e.target.value)}
                style={{ padding: '0.5rem', borderRadius: '8px', background: '#161616', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
              >
                <option value="">Selecciona una opción</option>
                {MOTIVOS_ESTAR_AQUI.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.88rem' }}>
              ¿Cómo te enteraste de nosotros?
              <select
                value={perfil.comoSeEntero}
                onChange={(e) => cambiarCampo('comoSeEntero', e.target.value)}
                style={{ padding: '0.5rem', borderRadius: '8px', background: '#161616', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
              >
                <option value="">Selecciona una opción</option>
                {CANALES_ENTERARSE.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.88rem' }}>
              ¿A qué te dedicas? (Banco de ayuda)
              <input
                value={perfil.dedicacion}
                onChange={(e) => cambiarCampo('dedicacion', e.target.value)}
                placeholder="Tu oficio, profesión o área en la que puedes aportar"
                style={{ padding: '0.5rem', borderRadius: '8px', background: '#161616', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
              />
            </label>

            {guardadoOk && (
              <p style={{ color: '#2bea5f', fontSize: '0.88rem', margin: 0 }}>Datos de perfil guardados.</p>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.4rem' }}>
              <button type="button" className="btn btn--secundario" onClick={() => setPerfilAbierto(false)}>
                Cerrar
              </button>
              <button type="submit" className="btn btn--primario">
                Guardar perfil
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}