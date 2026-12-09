import Miniatura from './Miniatura'
import { puedeVer } from '../utils/acceso'

export default function VideoCard({ video, planUsuario, onAbrir }) {
  const libre = puedeVer(planUsuario, video.planRequerido)
  const esDestacado = Boolean(video.destacado)

  return (
    <article className="video-card">
      <button className="video-card__boton" onClick={() => onAbrir(video)} aria-label={`Abrir ${video.titulo}`}>
        <Miniatura video={video} libre={libre} />
      </button>

      {esDestacado && (
        <span
          style={{
            display: 'inline-block',
            marginTop: '0.4rem',
            padding: '0.15rem 0.5rem',
            borderRadius: '999px',
            fontSize: '0.72rem',
            fontWeight: 700,
            background: 'rgba(43, 234, 95, 0.16)',
            color: '#2bea5f',
            border: '1px solid rgba(43, 234, 95, 0.4)',
          }}
        >
          Destacado
        </span>
      )}

      <h3 className="video-card__titulo">
        <strong>{video.titulo}</strong>
      </h3>

      {video.fecha && (
        <p style={{ fontSize: '0.78rem', opacity: 0.65, margin: '0.15rem 0 0.35rem' }}>
          {video.fecha}
        </p>
      )}

      <p className="video-card__desc">{video.descripcion}</p>
    </article>
  )
}