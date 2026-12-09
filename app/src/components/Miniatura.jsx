import { useState, useEffect } from 'react'
import { Play, Lock, FileText } from 'lucide-react'
import IconoCategoria from './IconoCategoria'

function resolverRuta(valor, carpeta) {
  if (!valor || typeof valor !== 'string') return ''
  const limpio = valor.trim()
  if (!limpio) return ''
  if (limpio.startsWith('http://') || limpio.startsWith('https://') || limpio.startsWith('/')) {
    return limpio
  }
  return `${carpeta}/${limpio}`
}

export default function Miniatura({ video, libre }) {
  const esTextoPlano =
    'imagenUrl' in video ||
    'pdfUrl' in video ||
    ('videoUrl' in video && !video.duracionSeg)

  const srcInicial =
    resolverRuta(video.miniaturaUrl, '/uploads/miniaturas') ||
    resolverRuta(video.imagenUrl, '/uploads/documentacion') ||
    resolverRuta(video.miniatura, '/uploads/miniaturas') ||
    resolverRuta(video.imagen, '/uploads/documentacion')

  const [errorCarga, setErrorCarga] = useState(false)

  useEffect(() => {
    setErrorCarga(false)
  }, [srcInicial])

  const mostrarImagen = Boolean(srcInicial) && !errorCarga

  return (
    <div className="miniatura">
      {mostrarImagen ? (
        <img
          className="miniatura__img"
          src={srcInicial}
          alt={video.titulo || ''}
          loading="lazy"
          onError={() => setErrorCarga(true)}
        />
      ) : (
        <IconoCategoria
          categoria={video.categoria}
          className="miniatura__fondo"
          strokeWidth={1}
          aria-hidden="true"
        />
      )}
      <span className={'miniatura__boton' + (libre ? '' : ' miniatura__boton--bloqueado')}>
        {libre ? (
          esTextoPlano ? <FileText size={20} /> : <Play size={22} fill="currentColor" />
        ) : (
          <Lock size={20} />
        )}
      </span>

      {!esTextoPlano && video.duracion && (
        <span className="miniatura__duracion">{video.duracion}</span>
      )}
    </div>
  )
}