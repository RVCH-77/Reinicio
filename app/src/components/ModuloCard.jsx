import { Lock } from 'lucide-react'
import IconoCategoria from './IconoCategoria'
import { descripcionModulo, slugModulo } from '../data/modulos'

export default function ModuloCard({ categoria, bloqueado = false, activo = false, compacto = false, onClick }) {
  return (
    <button
      type="button"
      className={
        'modulo-card' +
        (activo ? ' modulo-card--activo' : '') +
        (compacto ? ' modulo-card--compacto' : '')
      }
      data-modulo={slugModulo(categoria.nombre)}
      aria-current={activo ? 'true' : undefined}
      onClick={onClick}
    >
      <span className="modulo-card__icono">
        <IconoCategoria categoria={categoria.nombre} size={compacto ? 20 : 24} strokeWidth={1.7} aria-hidden="true" />
      </span>
      {bloqueado && <Lock className="modulo-card__candado" size={15} aria-label="Bloqueado" />}
      <span className="modulo-card__nombre">{categoria.nombre}</span>
      <span className="modulo-card__desc">{descripcionModulo(categoria.nombre)}</span>
    </button>
  )
}
