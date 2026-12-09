import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ArrowRight } from 'lucide-react'
import { CATEGORIAS } from '../data/cursos'
import { moduloTieneAcceso } from '../data/modulos'
import ModuloCard from './ModuloCard'

const PESTANAS = [
  { id: 'inicio', texto: 'Inicio' },
  { id: 'suscripciones', texto: 'Suscripciones' },
  { id: 'nuevo', texto: 'Nuevo' },
]

export default function NavBar({ pagina, categoria, planUsuario, onNavegar }) {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!menuAbierto) return
    const fuera = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenuAbierto(false) }
    const tecla = (e) => { if (e.key === 'Escape') setMenuAbierto(false) }
    document.addEventListener('mousedown', fuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('mousedown', fuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [menuAbierto])

  const elegirCurso = (id) => {
    setMenuAbierto(false)
    onNavegar('categorias', id)
  }

  return (
    <div className="nav-contenedor">
      <nav className="nav" aria-label="Secciones">
        {PESTANAS.map((p) => (
          <button
            key={p.id}
            className={'nav__item' + (pagina === p.id ? ' nav__item--activo' : '')}
            aria-current={pagina === p.id ? 'page' : undefined}
            onClick={() => onNavegar(p.id)}
          >
            {p.texto}
          </button>
        ))}

        <div className="nav__categorias" ref={ref}>
          <button
            className={'nav__item' + (pagina === 'categorias' ? ' nav__item--activo' : '')}
            aria-haspopup="menu"
            aria-expanded={menuAbierto}
            onClick={() => setMenuAbierto((v) => !v)}
          >
            Cursos
            <ChevronDown size={24} strokeWidth={2.4} className={'nav__flecha' + (menuAbierto ? ' nav__flecha--abierta' : '')} />
          </button>

          {menuAbierto && (
            <div className="desplegable desplegable--cursos" role="menu">
              <div className="desplegable__cabecera">
                <strong>Elige un curso</strong>
                <button type="button" className="enlace-flecha" onClick={() => elegirCurso('todas')}>
                  Ver todos los cursos <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>

              <div className="modulos-grid modulos-grid--menu">
                {CATEGORIAS.map((c) => (
                  <ModuloCard
                    key={c.id}
                    categoria={c}
                    compacto
                    activo={pagina === 'categorias' && categoria === c.id}
                    bloqueado={!moduloTieneAcceso(c.id, planUsuario)}
                    onClick={() => elegirCurso(c.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>
    </div>
  )
}
