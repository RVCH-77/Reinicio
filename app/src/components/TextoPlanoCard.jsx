import Miniatura from './Miniatura'
import { puedeVer } from '../utils/acceso'

export default function TextoPlanoCard({ item, planUsuario, onAbrir }) {
  const libre = puedeVer(planUsuario, item.planRequerido)

  return (
    <article className="video-card">
      <button className="video-card__boton" onClick={() => onAbrir(item)} aria-label={`Abrir ${item.titulo}`}>
        <Miniatura video={item} libre={libre} />
      </button>
      <h3 className="video-card__titulo">
        <strong>{item.titulo}</strong>
      </h3>
      <p className="video-card__desc">{item.descripcion}</p>
    </article>
  )
}