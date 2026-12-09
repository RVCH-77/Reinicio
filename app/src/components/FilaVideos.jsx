import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import VideoCard from './VideoCard'
import TextoPlanoCard from './TextoPlanoCard'

export default function FilaVideos({ titulo, videos, planUsuario, onAbrir }) {
  const pista = useRef(null)

  const mover = (direccion) => {
    const el = pista.current
    if (!el) return
    el.scrollBy({ left: direccion * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section className="fila">
      <div className="fila__cabecera">
        <h2 className="fila__titulo">{titulo}</h2>
        <div className="fila__flechas">
          <button className="icono-btn" onClick={() => mover(-1)} aria-label={`Anterior en ${titulo}`}>
            <ChevronLeft size={22} />
          </button>
          <button className="icono-btn" onClick={() => mover(1)} aria-label={`Siguiente en ${titulo}`}>
            <ChevronRight size={22} />
          </button>
        </div>
      </div>

      <div className="fila__pista" ref={pista}>
        {videos.map((item) => {
          const esTextoPlano = 'imagenUrl' in item || 'pdfUrl' in item

          return esTextoPlano ? (
            <TextoPlanoCard key={`tp-${item.id}`} item={item} planUsuario={planUsuario} onAbrir={onAbrir} />
          ) : (
            <VideoCard key={`vid-${item.id}`} video={item} planUsuario={planUsuario} onAbrir={onAbrir} />
          )
        })}
      </div>
    </section>
    
  )
}
