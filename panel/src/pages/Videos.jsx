import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Search, Film, Loader2, WifiOff } from 'lucide-react'
import FilaVideo from '../components/FilaVideo'
import VideoForm from '../components/VideoForm'
import Select from '../components/Select'
import { api } from '../services/api'

const normalizar = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const esElementoTextoPlano = (item) =>
  'imagenUrl' in item || 'pdfUrl' in item || ('videoUrl' in item && !item.duracionSeg)

export default function Videos({ avisar }) {
  const [elementos, setElementos] = useState([])
  const [opciones, setOpciones] = useState({ planes: [], categorias: [] })
  const [estado, setEstado] = useState('cargando')
  const [form, setForm] = useState(null)
  const [filtros, setFiltros] = useState({ texto: '', categoria: '', plan: '', estado: '' })

  const cargar = useCallback(async () => {
    setEstado('cargando')
    try {
      const [ops, listaVideos, listaTextoPlano] = await Promise.all([
        api('/admin/opciones'),
        api('/admin/videos'),
        api('/admin/texto-plano').catch(() => []),
      ])

      setOpciones(ops)
      setElementos([...(listaVideos || []), ...(listaTextoPlano || [])])
      setEstado('listo')
    } catch {
      setEstado('error')
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  const visibles = useMemo(() => {
    const q = normalizar(filtros.texto.trim())
    return elementos.filter((item) =>
      (!q || normalizar(`${item.titulo} ${item.descripcion}`).includes(q)) &&
      (!filtros.categoria || String(item.categoriaId) === filtros.categoria) &&
      (!filtros.plan || String(item.planId) === filtros.plan) &&
      (!filtros.estado || (filtros.estado === 'publicado') === item.publicado)
    )
  }, [elementos, filtros])

  const totales = useMemo(() => {
    const publicados = elementos.filter((i) => i.publicado).length
    const minutos = Math.round(elementos.reduce((s, i) => s + (i.duracionSeg || 0), 0) / 60)
    return { total: elementos.length, publicados, borradores: elementos.length - publicados, minutos }
  }, [elementos])

  const mismaEntidad = (a, b) => a.id === b.id && esElementoTextoPlano(a) === esElementoTextoPlano(b)

  const alGuardar = (item, editado) => {
    setElementos((lista) =>
      editado ? lista.map((i) => (mismaEntidad(i, item) ? item : i)) : [item, ...lista]
    )
    setForm(null)
    avisar(editado ? 'Cambios guardados' : item.publicado ? 'Publicado en la app' : 'Guardado como borrador')
  }

  const publicar = async (item, publicado) => {
    try {
      const endpoint = esElementoTextoPlano(item)
        ? `/admin/texto-plano/${item.id}/publicado`
        : `/admin/videos/${item.id}/publicado`
      const actualizado = await api(endpoint, { method: 'PATCH', body: { publicado } })

      setElementos((lista) => lista.map((i) => (mismaEntidad(i, item) ? actualizado : i)))
      avisar(publicado ? 'Ya aparece en la app' : 'Se ocultó de la app')
    } catch (err) {
      avisar(err.message, 'error')
    }
  }

  const borrar = async (item) => {
    try {
      const endpoint = esElementoTextoPlano(item)
        ? `/admin/texto-plano/${item.id}`
        : `/admin/videos/${item.id}`
      await api(endpoint, { method: 'DELETE' })
      setElementos((lista) => lista.filter((i) => !mismaEntidad(i, item)))
      avisar('Elemento borrado')
      return true
    } catch (err) {
      avisar(err.message, 'error')
      return false
    }
  }

  const cambiarFiltro = (campo, valor) => setFiltros((f) => ({ ...f, [campo]: valor }))
  const hayFiltros = Object.values(filtros).some(Boolean)
  const cerrarForm = useCallback(() => setForm(null), [])

  if (estado === 'cargando') {
    return (
      <div className="estado-pagina">
        <Loader2 size={30} className="girando" /> Cargando catálogo completo...
      </div>
    )
  }

  if (estado === 'error') {
    return (
      <div className="estado-pagina">
        <WifiOff size={30} strokeWidth={1.6} />
        <p>No se pudo conectar con la API. Revisa que el servidor esté encendido.</p>
        <button className="btn btn--primario" onClick={cargar}>
          Reintentar
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="encabezado">
        <div>
          <h1 className="encabezado__titulo">Contenido</h1>
          <p className="encabezado__sub">
            Administra los videos y recursos multiformato que aparecen en la app de tus clientes.
          </p>
        </div>
        <button className="btn btn--primario" onClick={() => setForm({ item: null })}>
          <Plus size={18} strokeWidth={2.4} /> Subir contenido
        </button>
      </div>

      <div className="resumen">
        <Dato valor={totales.total} texto="Total elementos" />
        <Dato valor={totales.publicados} texto="Publicados" acento />
        <Dato valor={totales.borradores} texto="Borradores" />
        <Dato valor={totales.minutos} texto="Minutos aprox." />
      </div>

      {elementos.length > 0 && (
        <div className="filtros">
          <label className="buscador">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar en el catálogo"
              value={filtros.texto}
              onChange={(e) => cambiarFiltro('texto', e.target.value)}
              aria-label="Buscar"
            />
          </label>
          <Select
            value={filtros.categoria}
            onChange={(v) => cambiarFiltro('categoria', v)}
            aria-label="Filtrar por categoría"
          >
            <option value="">Todas las categorías</option>
            {opciones.categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </Select>
          <Select
            value={filtros.plan}
            onChange={(v) => cambiarFiltro('plan', v)}
            aria-label="Filtrar por plan"
          >
            <option value="">Todos los planes</option>
            {opciones.planes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </Select>
          <Select
            value={filtros.estado}
            onChange={(v) => cambiarFiltro('estado', v)}
            aria-label="Filtrar por estado"
          >
            <option value="">Todos</option>
            <option value="publicado">Publicados</option>
            <option value="borrador">Borradores</option>
          </Select>
        </div>
      )}

      {elementos.length === 0 ? (
        <div className="vacio">
          <Film size={44} strokeWidth={1.4} />
          <h2>Aún no hay contenido cargado</h2>
          <p>Sube el primer elemento y elige su plan de acceso.</p>
          <button className="btn btn--primario" onClick={() => setForm({ item: null })}>
            <Plus size={18} strokeWidth={2.4} /> Subir contenido
          </button>
        </div>
      ) : visibles.length === 0 ? (
        <div className="vacio">
          <Search size={40} strokeWidth={1.4} />
          <h2>Ningún elemento coincide con la búsqueda</h2>
          {hayFiltros && (
            <button
              className="btn btn--fantasma"
              onClick={() => setFiltros({ texto: '', categoria: '', plan: '', estado: '' })}
            >
              Quitar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="lista">
          {visibles.map((item) => (
            <FilaVideo
              key={`${esElementoTextoPlano(item) ? 'tp' : 'v'}-${item.id}`}
              video={item}
              onEditar={(i) => setForm({ item: i })}
              onPublicar={publicar}
              onBorrar={borrar}
            />
          ))}
        </div>
      )}

      {form && (
        <VideoForm
          video={form.item}
          opciones={opciones}
          onCerrar={cerrarForm}
          onGuardado={alGuardar}
        />
      )}
    </>
  )
}

function Dato({ valor, texto, acento = false }) {
  return (
    <div className={'dato' + (acento ? ' dato--acento' : '')}>
      <strong>{valor}</strong>
      <span>{texto}</span>
    </div>
  )
}