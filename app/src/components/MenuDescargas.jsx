import { useEffect, useRef, useState } from 'react'
import { Download, FileText, Lock } from 'lucide-react'
import { TEXTO_PLANO } from '../data/cursos'
import { puedeVer, nombreCategoria } from '../utils/acceso'

// Misma regla que usa TextoPlanoModal para armar el enlace de descarga.
function obtenerUrlDescarga(origen) {
  if (!origen) return null
  const limpio = origen.replace(/^https?:\/\/[^/]+/, '')
  const partes = limpio.split('/uploads/')
  if (partes.length < 2) return origen
  return `/api/descargas/${partes[1]}`
}

export default function MenuDescargas({ planUsuario, onIrPlanes }) {
  const [abierto, setAbierto] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!abierto) return
    const fuera = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false) }
    const tecla = (e) => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('mousedown', fuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('mousedown', fuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [abierto])

  const pdfs = TEXTO_PLANO.filter((item) => item.pdfUrl)

  return (
    <div className="menu-descargas" ref={ref}>
      <button
        type="button"
        className="btn-descargas"
        aria-haspopup="menu"
        aria-expanded={abierto}
        onClick={() => setAbierto((v) => !v)}
      >
        <Download size={17} aria-hidden="true" />
        <span className="btn-descargas__texto">Descargas</span>
        {pdfs.length > 0 && <span className="btn-descargas__conteo">{pdfs.length}</span>}
      </button>

      {abierto && (
        <div className="desplegable desplegable--derecha desplegable--descargas" role="menu">
          <div className="desplegable__info">
            <strong>Descargas</strong>
            <span>PDFs y material complementario</span>
          </div>

          {pdfs.length === 0 && <p className="desplegable__vacio">Aún no hay archivos para descargar.</p>}

          {pdfs.map((item) => {
            const libre = puedeVer(planUsuario, item.planRequerido)
            const contenido = (
              <>
                {libre ? <FileText size={18} aria-hidden="true" /> : <Lock size={18} aria-hidden="true" />}
                <span className="descarga-item__texto">
                  <strong>{item.titulo}</strong>
                  <small>{libre ? nombreCategoria(item.categoria) : 'Incluido en un plan superior'}</small>
                </span>
                {libre && <Download size={16} aria-hidden="true" />}
              </>
            )

            return libre ? (
              <a
                key={`pdf-${item.id}`}
                href={obtenerUrlDescarga(item.pdfUrl)}
                download
                role="menuitem"
                className="desplegable__item descarga-item"
                onClick={() => setAbierto(false)}
              >
                {contenido}
              </a>
            ) : (
              <button
                key={`pdf-${item.id}`}
                type="button"
                role="menuitem"
                className="desplegable__item descarga-item descarga-item--bloqueada"
                onClick={() => {
                  setAbierto(false)
                  onIrPlanes?.()
                }}
              >
                {contenido}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
