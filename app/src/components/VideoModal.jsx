import { Lock, ChevronLeft, ChevronRight } from 'lucide-react'
import Modal from './Modal'
import IconoCategoria from './IconoCategoria'
import { PLANES } from '../data/cursos'
import { puedeVer, nombreCategoria, buscarPlan } from '../utils/acceso'

export default function VideoModal({
  video,
  planUsuario,
  onCerrar,
  onIrPlanes,
  onDesbloquear,
  onAnterior,
  onSiguiente,
}) {
  const libre = puedeVer(planUsuario, video.planRequerido)
  const planNecesario = buscarPlan(video.planRequerido)
  const esPlanMasAlto = planNecesario?.nivel === Math.max(...PLANES.map((p) => p.nivel))

  return (
    <Modal titulo={video.titulo} onCerrar={onCerrar} ancho={860}>
      <div className="reproductor" style={{ position: 'relative' }}>
        {onAnterior && (
          <button
            type="button"
            onClick={onAnterior}
            aria-label="Video anterior"
            style={{
              position: 'absolute',
              left: '0.6rem',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 3,
              background: 'rgba(0,0,0,0.65)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '999px',
              width: '40px',
              height: '40px',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronLeft size={22} />
          </button>
        )}

        {onSiguiente && (
          <button
            type="button"
            onClick={onSiguiente}
            aria-label="Siguiente video"
            style={{
              position: 'absolute',
              right: '0.6rem',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 3,
              background: 'rgba(0,0,0,0.65)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '999px',
              width: '40px',
              height: '40px',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={22} />
          </button>
        )}

        {libre && video.videoUrl ? (
          <video
            key={video.id}
            className="reproductor__video"
            src={video.videoUrl}
            poster={video.miniaturaUrl ?? undefined}
            controls
            autoPlay
            playsInline
            controlsList="nodownload"
          />
        ) : (
          <>
            {video.miniaturaUrl ? (
              <img className="reproductor__poster" src={video.miniaturaUrl} alt="" />
            ) : (
              <IconoCategoria categoria={video.categoria} className="reproductor__fondo" strokeWidth={1} aria-hidden="true" />
            )}
            <div className="reproductor__bloqueo">
              <Lock size={30} />
              <p>Este curso se incluye con el {planNecesario?.nombre.toLowerCase()}{esPlanMasAlto ? '' : ' o superior'}.</p>
              {planUsuario && planNecesario && onDesbloquear ? (
                <button className="btn btn--primario" onClick={() => onDesbloquear(planNecesario)}>
                  Agregar curso ({planNecesario.nombre})
                </button>
              ) : (
                <button className="btn btn--primario" onClick={onIrPlanes}>Ver planes</button>
              )}
            </div>
          </>
        )}
      </div>

      <p className="video-modal__meta">
        {nombreCategoria(video.categoria)}
        {video.duracion ? `, ${video.duracion}` : ''}
        {video.fecha ? ` • ${video.fecha}` : ''}
      </p>
      <p className="video-modal__desc">{video.descripcion}</p>
    </Modal>
  )
}