import { useEffect, useMemo, useRef, useState } from 'react'
import { Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, Download, Lock, Play, Signal } from 'lucide-react'
import IconoCategoria from './IconoCategoria'
import { VIDEOS } from '../data/cursos'
import { descripcionModulo, slugModulo } from '../data/modulos'
import { puedeVer, nivelDe } from '../utils/acceso'

const NIVELES = { 1: 'Inicial', 2: 'Intermedio', 3: 'Avanzado' }

const ESTADOS_REPUBLICA = ['Guanajuato', 'CDMX', 'Veracruz']

const TEMAS_JURIDICOS = [
  'Elegir un buen abogado',
  'Ley Igualdad Hombres',
  'Ley Civil',
  'Ley Penal',
]

const CAPITULOS_EJEMPLO = [
  { titulo: 'Capítulo 1', contenido: 'Disposiciones generales y principios rectores.' },
  { titulo: 'Capítulo 2', contenido: 'Derechos, obligaciones y alcances legales aplicables.' },
  { titulo: 'Capítulo 3', contenido: 'Procedimientos, términos y garantías.' },
  { titulo: 'Capítulo 4', contenido: 'Validez de los actos, nulidades y observancia de la ley.' },
  { titulo: 'Capítulo 5', contenido: 'Responsabilidades, medidas y recursos.' },
  { titulo: 'Capítulo 6', contenido: 'Disposiciones complementarias y transitorias.' },
]

const leer = (clave) => {
  try {
    const v = JSON.parse(localStorage.getItem(clave) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const guardar = (clave, valor) => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor))
  } catch {
    // sin almacenamiento disponible: se ignora
  }
}

// Pantalla de un curso/módulo: progreso, tira de videos, reproductor y panel de detalle.
export default function ModuloVista({ categoria, planUsuario, onAbrirVideo, onDescargarPdfJuridico }) {
  const [filtro, setFiltro] = useState('todos')
  const [activoId, setActivoId] = useState(null)
  const [vistos, setVistos] = useState(() => leer('reinicio_vistos'))
  const [destacados, setDestacados] = useState(() => leer('reinicio_destacados'))

  // Controles de Jurídico
  const [estadoRepublica, setEstadoRepublica] = useState('Guanajuato')
  const [materia, setMateria] = useState('Civil')
  const [leySeleccionada, setLeySeleccionada] = useState('Ley Civil')
  const [temaActivo, setTemaActivo] = useState('Ley Civil')
  const [capitulosAbiertos, setCapitulosAbiertos] = useState([])

  const tira = useRef(null)
  const esJuridico = slugModulo(categoria.nombre) === 'juridico'

  useEffect(() => {
    setFiltro('todos')
    setActivoId(null)
    setCapitulosAbiertos([])
  }, [categoria.id])

  const videos = useMemo(() => VIDEOS.filter((v) => v.categoria === categoria.id), [categoria.id])

  const esVisto = (v) => vistos.includes(v.id)
  const esDestacado = (v) => Boolean(v.destacado) || destacados.includes(v.id)

  const cambiar = (lista, setLista, clave, id) => {
    const nueva = lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]
    setLista(nueva)
    guardar(clave, nueva)
  }
  const alternarVisto = (id) => cambiar(vistos, setVistos, 'reinicio_vistos', id)
  const alternarDestacado = (id) => cambiar(destacados, setDestacados, 'reinicio_destacados', id)
  const marcarVisto = (id) => {
    if (!vistos.includes(id)) cambiar(vistos, setVistos, 'reinicio_vistos', id)
  }

  const moverTira = (direccion) => {
    const el = tira.current
    if (el) el.scrollBy({ left: direccion * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  const alternarCapitulo = (titulo) => {
    setCapitulosAbiertos((prev) =>
      prev.includes(titulo) ? prev.filter((item) => item !== titulo) : [...prev, titulo]
    )
  }

  const manejarDescargarPdf = () => {
    if (typeof onDescargarPdfJuridico === 'function') {
      onDescargarPdfJuridico({
        estado: estadoRepublica,
        materia,
        ley: leySeleccionada,
        tema: temaActivo,
      })
    }
  }

  if (!videos.length) {
    return (
      <div className="vacio">
        <IconoCategoria categoria={categoria.nombre} size={44} strokeWidth={1.5} aria-hidden="true" />
        <h2>Todavía no hay cursos en {categoria.nombre}</h2>
        <p>En cuanto se publiquen los verás aquí.</p>
      </div>
    )
  }

  const nVistos = videos.filter(esVisto).length
  const nDestacados = videos.filter(esDestacado).length
  const progreso = Math.round((nVistos / videos.length) * 100)

  const lista = videos.filter((v) =>
    filtro === 'destacados' ? esDestacado(v) : filtro === 'vistos' ? esVisto(v) : true
  )

  const activo = videos.find((v) => v.id === activoId) ?? videos[0]
  const numeroActivo = videos.indexOf(activo) + 1
  const siguiente = videos[numeroActivo] ?? null
  const libre = puedeVer(planUsuario, activo.planRequerido)
  const nivel = NIVELES[nivelDe(activo.planRequerido)] ?? 'Inicial'

  const FILTROS = [
    ['todos', 'Todos', videos.length],
    ['destacados', 'Destacados', nDestacados],
    ['vistos', 'Vistos', nVistos],
  ]

  return (
    <section className="modulo-vista" data-modulo={slugModulo(categoria.nombre)} aria-label={`Curso ${categoria.nombre}`}>
      <header className="modulo-vista__cabecera">
        <span className="modulo-vista__icono">
          <IconoCategoria categoria={categoria.nombre} size={30} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <div className="modulo-vista__titulos">
          <h2>{categoria.nombre}</h2>
          <p>{descripcionModulo(categoria.nombre)}</p>
        </div>
        <div className="progreso-modulo">
          <span className="progreso-modulo__texto">
            Tu progreso en este módulo <strong>{progreso}% completado</strong>
          </span>
          <div className="progreso" role="progressbar" aria-valuenow={progreso} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${progreso}%` }} />
          </div>
        </div>
      </header>

      {esJuridico && (
        <div className="juridico-panel">
          <div className="juridico-barra">
            <div className="juridico-controles">
              <label className="juridico-campo">
                <span>Estado de la República:</span>
                <select
                  className="juridico-select"
                  value={estadoRepublica}
                  onChange={(e) => setEstadoRepublica(e.target.value)}
                >
                  {ESTADOS_REPUBLICA.map((estado) => (
                    <option key={estado} value={estado}>{estado}</option>
                  ))}
                </select>
              </label>

              <div className="juridico-materia" role="group" aria-label="Materia jurídica">
                {['Civil', 'Penal'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={'chip' + (materia === item ? ' chip--activo' : '')}
                    onClick={() => setMateria(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <select
                className="juridico-select"
                aria-label="Seleccionar ley"
                value={leySeleccionada}
                onChange={(e) => setLeySeleccionada(e.target.value)}
              >
                <option value="Ley Civil">Ley Civil</option>
                <option value="Ley Penal">Ley Penal</option>
                <option value="Ley Igualdad Hombres">Ley Igualdad Hombres</option>
              </select>
            </div>

            <button type="button" className="btn btn--secundario juridico-descargar" onClick={manejarDescargarPdf}>
              <Download size={16} aria-hidden="true" />
              Descargar PDF
            </button>
          </div>

          <div className="juridico-subtemas">
            {TEMAS_JURIDICOS.map((tema) => (
              <button
                key={tema}
                type="button"
                className={'chip' + (temaActivo === tema ? ' chip--activo' : '')}
                onClick={() => {
                  setTemaActivo(tema)
                  if (tema === 'Ley Civil' || tema === 'Ley Penal' || tema === 'Ley Igualdad Hombres') {
                    setLeySeleccionada(tema)
                  }
                }}
              >
                {tema}
              </button>
            ))}
          </div>

          <h3 className="juridico-ley-titulo">
            {leySeleccionada} — {estadoRepublica} ({materia})
          </h3>

          <div className="juridico-capitulos">
            {CAPITULOS_EJEMPLO.map((cap) => {
              const abierto = capitulosAbiertos.includes(cap.titulo)
              return (
                <div key={cap.titulo} className="juridico-acordeon">
                  <button
                    type="button"
                    className="juridico-acordeon__cabecera"
                    aria-expanded={abierto}
                    onClick={() => alternarCapitulo(cap.titulo)}
                  >
                    <span>{cap.titulo}</span>
                    <ChevronDown
                      size={18}
                      className={'nav__flecha' + (abierto ? ' nav__flecha--abierta' : '')}
                      aria-hidden="true"
                    />
                  </button>
                  {abierto && (
                    <div className="juridico-acordeon__cuerpo">
                      <p>{cap.contenido}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="modulo-vista__subcabecera">
        <h3>Contenido del módulo</h3>
        <div className="chips">
          {FILTROS.map(([id, texto, n]) => (
            <button
              key={id}
              type="button"
              className={'chip' + (filtro === id ? ' chip--activo' : '')}
              onClick={() => setFiltro(id)}
            >
              {texto} ({n})
            </button>
          ))}
        </div>
        <div className="fila__flechas">
          <button className="icono-btn" onClick={() => moverTira(-1)} aria-label="Anterior">
            <ChevronLeft size={20} />
          </button>
          <button className="icono-btn" onClick={() => moverTira(1)} aria-label="Siguiente">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="tira" ref={tira}>
        {lista.length === 0 && <p className="tira__vacio">No hay cursos en este filtro todavía.</p>}
        {lista.map((v) => {
          const bloqueado = !puedeVer(planUsuario, v.planRequerido)
          return (
            <button
              key={v.id}
              type="button"
              className={'tira__item' + (v.id === activo.id ? ' tira__item--activo' : '')}
              onClick={() => setActivoId(v.id)}
            >
              <span className="tira__mini">
                {v.miniaturaUrl ? (
                  <img src={v.miniaturaUrl} alt="" loading="lazy" />
                ) : (
                  <IconoCategoria categoria={categoria.nombre} size={34} strokeWidth={1.4} aria-hidden="true" />
                )}
                {v.duracion && <span className="tira__duracion">{v.duracion}</span>}
                {esVisto(v) && (
                  <span className="tira__estado" aria-label="Visto"><Check size={14} strokeWidth={3} /></span>
                )}
                {!esVisto(v) && bloqueado && (
                  <span className="tira__estado tira__estado--bloqueado" aria-label="Bloqueado"><Lock size={13} /></span>
                )}
              </span>
              <span className="tira__titulo">{videos.indexOf(v) + 1}. {v.titulo}</span>
            </button>
          )
        })}
      </div>

      <div className="curso">
        <div className="curso__reproductor">
          {libre && activo.videoUrl ? (
            <video
              key={activo.id}
              className="curso__video"
              src={activo.videoUrl}
              poster={activo.miniaturaUrl ?? undefined}
              controls
              playsInline
              controlsList="nodownload"
              onEnded={() => marcarVisto(activo.id)}
            />
          ) : (
            <>
              {activo.miniaturaUrl ? (
                <img className="curso__poster" src={activo.miniaturaUrl} alt="" />
              ) : (
                <IconoCategoria categoria={categoria.nombre} className="curso__fondo" strokeWidth={1} aria-hidden="true" />
              )}
              <button
                type="button"
                className={'curso__play' + (libre ? '' : ' curso__play--bloqueado')}
                onClick={() => onAbrirVideo(activo)}
                aria-label={libre ? `Reproducir ${activo.titulo}` : `Desbloquear ${activo.titulo}`}
              >
                {libre ? <Play size={30} fill="currentColor" /> : <Lock size={28} />}
              </button>
            </>
          )}
        </div>

        <aside className="curso__panel">
          <h3>{numeroActivo}. {activo.titulo}</h3>
          <p className="curso__desc">{activo.descripcion}</p>
          <p className="curso__meta">
            {activo.duracion && <span><Clock3 size={15} aria-hidden="true" /> {activo.duracion}</span>}
            <span><Signal size={15} aria-hidden="true" /> Nivel: {nivel}</span>
          </p>

          <div className="curso__acciones">
            <button type="button" className="btn btn--primario" onClick={() => alternarVisto(activo.id)}>
              <Check size={16} /> {esVisto(activo) ? 'Visto' : 'Marcar como visto'}
            </button>
            <button type="button" className="btn btn--secundario" onClick={() => alternarDestacado(activo.id)}>
              <Bookmark size={16} fill={esDestacado(activo) ? 'currentColor' : 'none'} />
              {esDestacado(activo) ? 'Guardado' : 'Guardar'}
            </button>
          </div>

          {siguiente && (
            <button type="button" className="curso__siguiente" onClick={() => setActivoId(siguiente.id)}>
              <small>Siguiente video</small>
              <strong>{numeroActivo + 1}. {siguiente.titulo}</strong>
              {siguiente.duracion && <small>{siguiente.duracion}</small>}
            </button>
          )}
        </aside>
      </div>
    </section>
  )
}