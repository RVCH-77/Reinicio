import { useEffect, useMemo, useState } from 'react'
import { FolderOpen, ChevronDown, FileDown } from 'lucide-react'
import FilaVideos from '../components/FilaVideos'
import ModuloCard from '../components/ModuloCard'
import ModuloVista from '../components/ModuloVista'
import { moduloTieneAcceso } from '../data/modulos'
import { CATEGORIAS, VIDEOS, TEXTO_PLANO } from '../data/cursos'

const normalizar = (t = '') =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

const ESTADOS_FALLBACK = ['Guanajuato', 'CDMX', 'Veracruz']

const SUBMENUS_JURIDICO = [
  'Elegir un buen abogado',
  'Ley Igualdad Hombres',
  'Ley Civil',
  'Ley Penal',
]

const SUBMENUS_GENERAL = [
  'Tus hijos',
  'Los 4 acuerdos',
  'Nueva pareja',
]

const CAPITULOS_LEY = [
  { id: 1, titulo: 'Capítulo 1', contenido: 'Disposiciones generales y ámbito de aplicación.' },
  { id: 2, titulo: 'Capítulo 2', contenido: 'Derechos, obligaciones y capacidad jurídica.' },
  { id: 3, titulo: 'Capítulo 3', contenido: 'Actos jurídicos, validez y nulidad.' },
  {
    id: 4,
    titulo: 'Capítulo 4',
    contenido:
      'Artículo 8°.- Los actos ejecutados contra el tenor de las leyes prohibitivas o de interés público serán nulos, excepto en los casos en que la ley ordene lo contrario.\nArtículo 9°.- La ley sólo queda abrogada o derogada por otra posterior que así lo declare expresamente.\nArtículo 10.- Contra la observancia de la ley no puede alegarse desuso, costumbre o práctica en contrario.',
  },
  { id: 5, titulo: 'Capítulo 5', contenido: 'Procedimientos, plazos y recursos aplicables.' },
  { id: 6, titulo: 'Capítulo 6', contenido: 'Disposiciones complementarias y transitorias.' },
]

export default function Categorias({
  categoria,
  busqueda = '',
  planUsuario,
  onAbrirVideo,
  onCambiarCategoria,
}) {
  const [estadosRepublica, setEstadosRepublica] = useState(ESTADOS_FALLBACK)
  const [cargandoEstados, setCargandoEstados] = useState(false)
  const [estadoRep, setEstadoRep] = useState('Guanajuato')
  const [ramaJuridica, setRamaJuridica] = useState('Civil')
  const [subtema, setSubtema] = useState('')
  const [capituloAbierto, setCapituloAbierto] = useState(4)

  // Espacio reservado para consultar la API de estados de la República en todas las secciones
  useEffect(() => {
    let activo = true

    const cargarEstados = async () => {
      setCargandoEstados(true)
      try {
        // TODO: Conectar aquí tu endpoint real de estados, por ejemplo:
        // const resp = await fetch('/api/estados')
        // if (!resp.ok) throw new Error('Error al cargar estados')
        // const data = await resp.json()
        // const lista = Array.isArray(data) ? data : (data.estados || [])
        // if (activo && lista.length > 0) {
        //   setEstadosRepublica(lista)
        // }
      } catch (err) {
        console.error('Error cargando estados:', err)
        if (activo) setEstadosRepublica(ESTADOS_FALLBACK)
      } finally {
        if (activo) setCargandoEstados(false)
      }
    }

    cargarEstados()
    return () => {
      activo = false
    }
  }, [])

  const q = normalizar(busqueda)
  const elegidas =
    categoria === 'todas'
      ? CATEGORIAS
      : CATEGORIAS.filter((c) => c.id === categoria)

  const esJuridico =
    normalizar(categoria || '').includes('juridic') ||
    elegidas.some((c) => normalizar(c.nombre).includes('juridic'))

  const opcionesSubmenu = useMemo(
    () => (esJuridico ? SUBMENUS_JURIDICO : SUBMENUS_GENERAL),
    [esJuridico]
  )

  useEffect(() => {
    setSubtema(esJuridico ? 'Ley Civil' : '')
  }, [categoria, esJuridico])

  // Con un curso elegido se muestra la pantalla del curso; abajo solo el material complementario.
  const vistaModulo = categoria !== 'todas' && elegidas.length > 0

  const filas = elegidas
    .map((c) => {
      const coincideCategoria = q && normalizar(c.nombre).includes(q)
      const todos = [
        ...(vistaModulo ? [] : VIDEOS.filter((v) => v.categoria === c.id)),
        ...TEXTO_PLANO.filter((tp) => tp.categoria === c.id),
      ]

      const elementos =
        !q || coincideCategoria
          ? todos
          : todos.filter((el) =>
              normalizar(`${el.titulo} ${el.descripcion ?? ''}`).includes(q)
            )

      return { ...c, elementos }
    })
    .filter((c) => c.elementos.length > 0)

  return (
    <section aria-label="Cursos">
      <div className="seccion-cabecera">
        <h1 className="seccion-cabecera__titulo">Cursos</h1>
        <p className="seccion-cabecera__texto">Cursos y contenidos para tu bienestar integral.</p>
      </div>

      <div className="modulos-grid modulos-grid--fila">
        <ModuloCard
          compacto
          categoria={{ id: 'todas', nombre: 'Todos los cursos' }}
          activo={categoria === 'todas'}
          onClick={() => onCambiarCategoria('todas')}
        />
        {CATEGORIAS.map((c) => (
          <ModuloCard
            key={c.id}
            compacto
            categoria={c}
            activo={categoria === c.id}
            bloqueado={!moduloTieneAcceso(c.id, planUsuario)}
            onClick={() => onCambiarCategoria(c.id)}
          />
        ))}
      </div>

      {vistaModulo && (
        <ModuloVista categoria={elegidas[0]} planUsuario={planUsuario} onAbrirVideo={onAbrirVideo} />
      )}

      {/* Controles de leyes: solo en Jurídico */}
      {esJuridico && categoria !== 'todas' && (
        <div
          style={{
            margin: '1.25rem 0 2rem',
            padding: '1.25rem',
            borderRadius: '14px',
            border: '1px solid rgba(255,255,255,0.12)',
            background: 'rgba(255,255,255,0.03)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem',
              alignItems: 'center',
              marginBottom: '1rem',
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
              Estado de la República:
              <select
                value={estadoRep}
                disabled={cargandoEstados}
                onChange={(e) => setEstadoRep(e.target.value)}
                style={{
                  padding: '0.4rem 0.65rem',
                  borderRadius: '8px',
                  background: '#161616',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              >
                {estadosRepublica.map((est) => {
                  const valor = typeof est === 'string' ? est : (est.nombre ?? est.id)
                  const etiqueta = typeof est === 'string' ? est : (est.nombre ?? est.id)
                  return (
                    <option key={valor} value={valor}>
                      {etiqueta}
                    </option>
                  )
                })}
              </select>
            </label>

            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {['Civil', 'Penal'].map((rama) => (
                <button
                  key={rama}
                  type="button"
                  className={'chip' + (ramaJuridica === rama ? ' chip--activo' : '')}
                  onClick={() => setRamaJuridica(rama)}
                >
                  {rama}
                </button>
              ))}
            </div>

            <select
              aria-label="Submenú de sección"
              value={subtema}
              onChange={(e) => setSubtema(e.target.value)}
              style={{
                padding: '0.4rem 0.65rem',
                borderRadius: '8px',
                background: '#161616',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            >
              <option value="">Submenú sección...</option>
              {opcionesSubmenu.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn--secundario"
              style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              onClick={() => window.print()}
            >
              <FileDown size={16} /> Descargar PDF
            </button>
          </div>

          {esJuridico && (
            <>
              <div className="chips" style={{ marginBottom: '1rem' }}>
                {SUBMENUS_JURIDICO.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    className={'chip' + (subtema === sub ? ' chip--activo' : '')}
                    onClick={() => setSubtema(sub)}
                  >
                    {sub}
                  </button>
                ))}
              </div>

              <h3 style={{ marginBottom: '0.75rem', fontSize: '1.05rem' }}>
                {subtema || 'Ley Civil'} — {estadoRep} ({ramaJuridica})
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {CAPITULOS_LEY.map((cap) => {
                  const abierto = capituloAbierto === cap.id
                  return (
                    <div
                      key={cap.id}
                      style={{
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '10px',
                        overflow: 'hidden',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setCapituloAbierto(abierto ? null : cap.id)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.7rem 1rem',
                          background: 'rgba(255,255,255,0.04)',
                          color: '#fff',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 600,
                        }}
                      >
                        <span>{cap.titulo}</span>
                        <ChevronDown
                          size={18}
                          style={{
                            transform: abierto ? 'rotate(180deg)' : 'none',
                            transition: 'transform 0.2s',
                          }}
                        />
                      </button>
                      {abierto && (
                        <div
                          style={{
                            padding: '0.85rem 1rem',
                            fontSize: '0.92rem',
                            lineHeight: 1.5,
                            whiteSpace: 'pre-line',
                            opacity: 0.9,
                          }}
                        >
                          {cap.contenido}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      )}

      {filas.length === 0 && !vistaModulo && (
        <div className="vacio">
          <FolderOpen size={44} strokeWidth={1.5} />
          <h2>Todavía no hay contenido aquí</h2>
          <p>
            {q
              ? 'No encontramos catálogos ni recursos que coincidan con tu búsqueda.'
              : 'En cuanto se publiquen elementos de esta categoría los verás en esta sección.'}
          </p>
        </div>
      )}

      {filas.map((c) => (
        <FilaVideos
          key={c.id}
          titulo={vistaModulo ? 'Material complementario' : c.nombre}
          videos={c.elementos}
          planUsuario={planUsuario}
          onAbrir={onAbrirVideo}
        />
      ))}
    </section>
  )
}