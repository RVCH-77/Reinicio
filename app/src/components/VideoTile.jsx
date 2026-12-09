import { Play, Lock } from 'lucide-react'
import IconoCategoria from './IconoCategoria'
import { puedeVer, etiquetaAcceso, nombreCategoria } from '../utils/acceso'

export default function VideoTile({ video, area, planUsuario, onAbrir, destacado = false }) {
  const libre = puedeVer(planUsuario, video.planRequerido)

  return (
    <button
      className={'tile tile--video' + (destacado ? ' tile--destacado' : '') + (video.miniaturaUrl ? ' tile--con-imagen' : '')}
      style={{ gridArea: area }}
      onClick={() => onAbrir(video)}
    >
      {video.miniaturaUrl ? (
        <img className="tile__imagen" src={video.miniaturaUrl} alt="" loading="lazy" />
      ) : (
        <IconoCategoria categoria={video.categoria} className="tile__fondo" strokeWidth={1} aria-hidden="true" />
      )}

      <span className={'tile__accion' + (libre ? '' : ' tile__accion--bloqueado')} aria-hidden="true">
        {libre ? <Play size={18} fill="currentColor" /> : <Lock size={16} />}
      </span>

      <span className="tile__pie">
        <span className="tile__meta">{nombreCategoria(video.categoria)}, {video.duracion}</span>
        <span className="tile__titulo">{video.titulo}</span>
        {destacado && <span className="tile__desc">{video.descripcion}</span>}
        <span className="tile__acceso">{etiquetaAcceso(planUsuario, video.planRequerido)}</span>
      </span>
    </button>
  )
}
