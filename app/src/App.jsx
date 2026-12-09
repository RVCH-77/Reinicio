import { useCallback, useEffect, useState } from 'react'
import { LifeBuoy, Power, WifiOff } from 'lucide-react'
import Header from './components/Header'
import NavBar from './components/NavBar'
import CheckoutModal from './components/CheckoutModal'
import VideoModal from './components/VideoModal'
import TextoPlanoModal from './components/TextoPlanoModal'
import AyudaModal from './components/AyudaModal'
import Modal from './components/Modal'
import Toast from './components/Toast'
import Inicio from './pages/Inicio'
import Suscripciones from './pages/Suscripciones'
import Nuevo from './pages/Nuevo'
import BancoAyuda from './pages/BancoAyuda'
import Categorias from './pages/Categorias'
import Resultados from './pages/Resultados'
import { VIDEOS, TEXTO_PLANO, PLANES, cargarCatalogo } from './data/cursos'
import { puedeVer, buscarPlan, nivelDe } from './utils/acceso'

export default function App() {
  const [estado, setEstado] = useState('cargando')
  const [catalogo, setCatalogo] = useState({ videos: VIDEOS, textoPlano: TEXTO_PLANO })

  const cargar = useCallback(() => {
    setEstado('cargando')
    cargarCatalogo()
      .then((datos) => {
        if (datos && typeof datos === 'object') {
          setCatalogo({
            videos: Array.isArray(datos.videos) && datos.videos.length ? datos.videos : VIDEOS,
            textoPlano:
              Array.isArray(datos.textoPlano) && datos.textoPlano.length
                ? datos.textoPlano
                : TEXTO_PLANO,
          })
        } else {
          setCatalogo({ videos: VIDEOS, textoPlano: TEXTO_PLANO })
        }
        setEstado('listo')
      })
      .catch(() => setEstado('error'))
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  if (estado === 'cargando') {
    return (
      <div className="pantalla-carga">
        <Power size={44} strokeWidth={2.4} className="pantalla-carga__logo" />
        <p>Cargando contenido</p>
      </div>
    )
  }

  if (estado === 'error') {
    return (
      <div className="pantalla-carga">
        <WifiOff size={40} strokeWidth={1.6} />
        <p>No pudimos conectar con el servidor.</p>
        <button className="btn btn--primario" onClick={cargar}>
          Reintentar
        </button>
      </div>
    )
  }

  return <Reinicio catalogo={catalogo} />
}

function Reinicio({ catalogo }) {
  const videosLista = catalogo?.videos?.length ? catalogo.videos : VIDEOS
  const textoPlanoLista = catalogo?.textoPlano?.length ? catalogo.textoPlano : TEXTO_PLANO
  const todoContenido = [...videosLista, ...textoPlanoLista]

  const [pagina, setPagina] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('vista') === 'suscripciones' ? 'suscripciones' : 'inicio'
  })
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState(null)

  // --- Pastilla (Roja / Azul): se elige después de pagar, solo sirve de estadística ---
  const [pastilla, setPastilla] = useState(() => localStorage.getItem('reinicio_pastilla') || '')

  // --- Suscripcion y upsell ---
  const [suscripcion, setSuscripcion] = useState(null)
  const [periodo, setPeriodo] = useState('mensual')
  const [planEnCheckout, setPlanEnCheckout] = useState(null)
  const [upsellAbierto, setUpsellAbierto] = useState(false)
  const [upsellPendiente, setUpsellPendiente] = useState(false)
  // Categoría del contenido que intentabas abrir antes de ir a pagar (para llevarte ahí después)
  const [categoriaPendiente, setCategoriaPendiente] = useState(null)

  // --- Ventanas y avisos ---
  const [itemAbierto, setItemAbierto] = useState(null)

  const [ultimoItem, setUltimoItem] = useState(
    () => [...todoContenido].sort((a, b) => nivelDe(a.planRequerido) - nivelDe(b.planRequerido))[0] ?? null
  )
  const [ayudaAbierta, setAyudaAbierta] = useState(false)
  const [toast, setToast] = useState('')

  const planUsuario = suscripcion?.planId ?? null

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3000)
    return () => clearTimeout(t)
  }, [toast])

  // Se llama desde el checkout, después de pagar: guarda la pastilla y te lleva al curso.
  const elegirPastilla = (tipo) => {
    setPastilla(tipo)
    try {
      localStorage.setItem('reinicio_pastilla', tipo)
    } catch {
      // sin almacenamiento disponible: se ignora
    }
    setPlanEnCheckout(null)
    navegar('categorias', categoriaPendiente ?? 'todas')
    setToast(tipo === 'roja' ? 'Elegiste la píldora roja: cambio profundo' : 'Elegiste la píldora azul: recuperación')

    if (upsellPendiente) {
      setUpsellPendiente(false)
      setUpsellAbierto(true)
    }
  }

  const navegar = (destino, cat) => {
    setBusqueda('')
    if (destino !== 'suscripciones') setCategoriaPendiente(null)
    setPagina(destino)
    if (cat) setCategoria(cat)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const abrirItem = (item) => {
    setItemAbierto(item)
    if (puedeVer(planUsuario, item.planRequerido)) setUltimoItem(item)
  }

  const irAPlanes = () => {
    setCategoriaPendiente(itemAbierto?.categoria ?? null)
    setItemAbierto(null)
    navegar('suscripciones')
  }

  const irACheckoutDirecto = (planObjetivo) => {
    setCategoriaPendiente(itemAbierto?.categoria ?? null)
    setItemAbierto(null)
    setPlanEnCheckout(planObjetivo)
  }

  const completarCheckoutDirecto = (sub) => {
    setPlanEnCheckout(null)
    if (categoriaPendiente) {
      navegar('categorias', categoriaPendiente)
    }
    const planComprado = sub ? buscarPlan(sub.planId) : null
    const planCompleto = PLANES[PLANES.length - 1]
    if (planCompleto && planComprado && planComprado.id !== planCompleto.id && planComprado.nivel === 2) {
      setUpsellPendiente(false)
      setUpsellAbierto(true)
    }
  }

  const cerrarItem = useCallback(() => setItemAbierto(null), [])
  const cerrarAyuda = useCallback(() => setAyudaAbierta(false), [])
  const cerrarCheckout = useCallback(() => setPlanEnCheckout(null), [])

  const pagoExitoso = (sub) => {
    setSuscripcion(sub)
    const planComprado = buscarPlan(sub.planId)
    setToast(`Suscripción activa: ${planComprado?.nombre ?? ''}`)

    const planCompleto = PLANES[PLANES.length - 1]
    if (planCompleto && planComprado && planComprado.id !== planCompleto.id && planComprado.nivel === 2) {
      setUpsellPendiente(true)
    }
  }

  const cancelarSuscripcion = () => {
    setSuscripcion(null)
    setToast('Suscripción cancelada')
  }

  const cerrarSesion = () => {
    setSuscripcion(null)
    navegar('inicio')
    setToast('Sesión cerrada')
  }

  const esTextoPlanoAbierto = itemAbierto ? ('imagenUrl' in itemAbierto || 'pdfUrl' in itemAbierto) : false
  const indiceVideoAbierto = itemAbierto && !esTextoPlanoAbierto
    ? videosLista.findIndex((v) => v.id === itemAbierto.id)
    : -1
  const videoAnterior = indiceVideoAbierto > 0 ? videosLista[indiceVideoAbierto - 1] : null
  const videoSiguiente =
    indiceVideoAbierto >= 0 && indiceVideoAbierto < videosLista.length - 1
      ? videosLista[indiceVideoAbierto + 1]
      : null

  const renderPagina = () => {
    if (busqueda.trim()) {
      return (
        <Resultados
          busqueda={busqueda}
          planUsuario={planUsuario}
          onAbrirVideo={abrirItem}
          onLimpiar={() => setBusqueda('')}
        />
      )
    }
    switch (pagina) {
      case 'suscripciones':
        return (
          <Suscripciones
            planUsuario={planUsuario}
            periodo={periodo}
            onCambiarPeriodo={setPeriodo}
            onElegirPlan={setPlanEnCheckout}
          />
        )
      case 'nuevo':
        return (
          <Nuevo
            planUsuario={planUsuario}
            onAbrirVideo={abrirItem}
            pastilla={pastilla}
            videos={videosLista}
            textoPlano={textoPlanoLista}
          />
        )
      case 'categorias':
        return (
          <Categorias
            categoria={categoria}
            planUsuario={planUsuario}
            onAbrirVideo={abrirItem}
            onCambiarCategoria={setCategoria}
            pastilla={pastilla}
          />
        )
      case 'banco-ayuda':
        return <BancoAyuda />
      default:
        return (
          <Inicio
            planUsuario={planUsuario}
            ultimoVideo={ultimoItem}
            onAbrirVideo={abrirItem}
            onNavegar={navegar}
            pastilla={pastilla}
          />
        )
    }
  }

  return (
    <div className="app">
      <Header
        busqueda={busqueda}
        onBuscar={setBusqueda}
        onElegirCategoria={(catId) => navegar('categorias', catId)}
        onInicio={() => navegar('inicio')}
        onAyuda={() => setAyudaAbierta(true)}
        planUsuario={planUsuario}
        suscripcion={suscripcion}
        onIrPlanes={() => navegar('suscripciones')}
        onCancelar={cancelarSuscripcion}
        onCerrarSesion={cerrarSesion}
      />

      <NavBar
        pagina={busqueda.trim() ? null : pagina}
        categoria={categoria}
        planUsuario={planUsuario}
        onNavegar={navegar}
      />

      <main className="contenido">{renderPagina()}</main>

      <footer className="pie">
        <button type="button" className="enlace pie__enlace" onClick={() => navegar('banco-ayuda')}>
          <LifeBuoy size={16} aria-hidden="true" /> Banco de ayuda
        </button>
        <span>Reinicio</span>
      </footer>

      {upsellAbierto && (
        <Modal titulo="Desbloquea todas las secciones" onCerrar={() => setUpsellAbierto(false)} ancho={480}>
          <p style={{ marginBottom: '1rem' }}>
            Ya diste el paso con 3 secciones. ¿Quieres aprovechar el paquete completo con las 6 secciones y acceso total?
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button className="btn" onClick={() => setUpsellAbierto(false)}>
              Seguir con mi plan
            </button>
            <button
              className="btn btn--primario"
              onClick={() => {
                setUpsellAbierto(false)
                const planCompleto = PLANES[PLANES.length - 1]
                if (planCompleto) setPlanEnCheckout(planCompleto)
              }}
            >
              Ver paquete completo
            </button>
          </div>
        </Modal>
      )}

      {planEnCheckout && (
        <CheckoutModal
          plan={planEnCheckout}
          periodo={periodo}
          suscripcionActual={suscripcion}
          tienePastilla={Boolean(pastilla)}
          onCerrar={cerrarCheckout}
          onExito={pagoExitoso}
          onPastilla={elegirPastilla}
          onCompletarDirecto={completarCheckoutDirecto}
        />
      )}

      {itemAbierto && (
        esTextoPlanoAbierto ? (
          <TextoPlanoModal
            item={itemAbierto}
            planUsuario={planUsuario}
            onCerrar={cerrarItem}
            onIrPlanes={irAPlanes}
            onDesbloquear={irACheckoutDirecto}
          />
        ) : (
          <VideoModal
            video={itemAbierto}
            planUsuario={planUsuario}
            onCerrar={cerrarItem}
            onIrPlanes={irAPlanes}
            onDesbloquear={irACheckoutDirecto}
            onAnterior={videoAnterior ? () => abrirItem(videoAnterior) : null}
            onSiguiente={videoSiguiente ? () => abrirItem(videoSiguiente) : null}
          />
        )
      )}

      {ayudaAbierta && <AyudaModal onCerrar={cerrarAyuda} />}

      <Toast mensaje={toast} />
    </div>
  )
}