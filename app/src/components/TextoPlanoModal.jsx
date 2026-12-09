import { Lock, FileText, Image as ImageIcon, Download } from 'lucide-react'
import Modal from './Modal'
import { PLANES } from '../data/cursos'
import { puedeVer, nombreCategoria, buscarPlan } from '../utils/acceso'

function obtenerUrlDescarga(origen) {
  if (!origen) return null
  const limpio = origen.replace(/^https?:\/\/[^/]+/, '')
  const partes = limpio.split('/uploads/')
  if (partes.length < 2) return origen
  return `/api/descargas/${partes[1]}`
}

export default function TextoPlanoModal({ item, planUsuario, onCerrar, onIrPlanes, onDesbloquear }) {
  const libre = puedeVer(planUsuario, item.planRequerido)
  const planNecesario = buscarPlan(item.planRequerido)
  const esPlanMasAlto = planNecesario?.nivel === Math.max(...PLANES.map((p) => p.nivel))

  const urlPdfDescarga = obtenerUrlDescarga(item.pdfUrl)

  return (
    <Modal titulo={item.titulo} onCerrar={onCerrar} ancho={860}>
      <div className="reproductor-multiformato">
        {libre ? (
          <div className="secuencia-pasos" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

            {item.imagenUrl && (
              <div className="paso-item">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', gap: '8px', flexWrap: 'wrap' }}>
                  <h4 style={{ color: '#00e676', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ImageIcon size={18} /> Imagen
                  </h4>
                </div>
                <img
                  src={item.imagenUrl}
                  alt="Imagen de la lección"
                  style={{ width: '100%', borderRadius: '8px', objectFit: 'contain', maxHeight: '500px' }}
                />
              </div>
            )}

            {item.pdfUrl && (
              <div className="paso-item" style={{ background: '#1a1a1a', padding: '1rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <FileText size={32} color="#00e676" />
                  <div>
                    <h4 style={{ color: '#fff', margin: 0 }}>Documento Complementario</h4>
                    <p style={{ color: '#aaa', margin: 0, fontSize: '0.9rem' }}>PDF listo para visualizar o descargar</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  {urlPdfDescarga && (
                    <a
                      href={urlPdfDescarga}
                      download
                      className="btn btn--fantasma"
                      style={{ textDecoration: 'none', padding: '0.5rem 1rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Download size={16} /> Descargar PDF
                    </a>
                  )}
                  <a
                    href={item.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--primario"
                    style={{ textDecoration: 'none', padding: '0.5rem 1rem', background: '#00e676', color: '#000', borderRadius: '4px', fontWeight: 'bold' }}
                  >
                    Abrir PDF
                  </a>
                </div>
              </div>
            )}

          </div>
        ) : (
          <div className="reproductor__bloqueo" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <Lock size={30} color="#00e676" />
            <p style={{ marginTop: '1rem' }}>
              Este contenido se incluye con el {planNecesario?.nombre.toLowerCase()}{esPlanMasAlto ? '' : ' o superior'}.
            </p>
            {planUsuario && planNecesario && onDesbloquear ? (
              <button
                className="btn btn--primario"
                onClick={() => onDesbloquear(planNecesario)}
                style={{ marginTop: '1rem' }}
              >
                Agregar curso ({planNecesario.nombre})
              </button>
            ) : (
              <button className="btn btn--primario" onClick={onIrPlanes} style={{ marginTop: '1rem' }}>
                Ver planes
              </button>
            )}
          </div>
        )}
      </div>

      <div style={{ marginTop: '1.5rem' }}>
        <p className="video-modal__meta" style={{ color: '#00e676', fontSize: '0.9rem' }}>
          {nombreCategoria(item.categoria)} • Material complementario
        </p>
        <p className="video-modal__desc" style={{ marginTop: '0.5rem', lineHeight: '1.5' }}>
          {item.descripcion}
        </p>
      </div>
    </Modal>
  )
}