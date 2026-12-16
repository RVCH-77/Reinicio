import { useCallback, useEffect, useState } from "react";
import { LifeBuoy, Power, WifiOff } from "lucide-react";
import Header from "./components/Header";
import NavBar from "./components/NavBar";
import MenuVentas from "./components/MenuVentas";
import LoginModal from "./components/LoginModal";
import VideoBienvenida from "./components/VideoBienvenida";
import CheckoutModal from "./components/CheckoutModal";
import VideoModal from "./components/VideoModal";
import TextoPlanoModal from "./components/TextoPlanoModal";
import AyudaModal from "./components/AyudaModal";
import Modal from "./components/Modal";
import Toast from "./components/Toast";
import Ventas from "./pages/Ventas";
import Suscripciones from "./pages/Suscripciones";
import Nuevo from "./pages/Nuevo";
import BancoAyuda from "./pages/BancoAyuda";
import Categorias from "./pages/Categorias";
import Resultados from "./pages/Resultados";
import {
  VIDEOS,
  TEXTO_PLANO,
  PLANES,
  CATEGORIAS,
  cargarCatalogo,
} from "./data/cursos";
import {
  puedeVer,
  buscarPlan,
  nivelDe,
  moduloDesbloqueado,
  limiteModulos,
} from "./utils/acceso";
import { leerEstado, guardarEstado } from "./data/estados";
import { cancelarSuscripcionApi } from "./services/pagos";

const CLAVE_SESION_SUSCRIPTOR = "reinicio_suscriptor_sesion";

const leerSesionGuardada = () => {
  try {
    const raw = localStorage.getItem(CLAVE_SESION_SUSCRIPTOR);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const guardarSesionEnStorage = (datos) => {
  try {
    if (datos) {
      localStorage.setItem(CLAVE_SESION_SUSCRIPTOR, JSON.stringify(datos));
    } else {
      localStorage.removeItem(CLAVE_SESION_SUSCRIPTOR);
    }
  } catch {
    // sin almacenamiento disponible: se ignora
  }
};

const resolverPlanDeUsuario = (usuario) => {
  if (!usuario) return null;
  const clave = String(
    usuario.plan_clave || usuario.planClave || "",
  ).toLowerCase();
  if (clave) {
    const porClave = PLANES.find(
      (p) =>
        String(p.id).toLowerCase() === clave ||
        String(p.clave || "").toLowerCase() === clave,
    );
    if (porClave) return porClave;
  }
  const nivel = Number(usuario.plan_id ?? usuario.planId);
  if (nivel >= 1 && nivel <= PLANES.length) {
    return PLANES[nivel - 1] ?? null;
  }
  return PLANES[0] ?? null;
};

export default function App() {
  const [estado, setEstado] = useState("cargando");

  const cargar = useCallback(() => {
    setEstado("cargando");
    cargarCatalogo()
      .then(() => setEstado("listo"))
      .catch(() => setEstado("error"));
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  if (estado === "cargando") {
    return (
      <div className="pantalla-carga">
        <Power size={44} strokeWidth={2.4} className="pantalla-carga__logo" />
        <p>Cargando contenido</p>
      </div>
    );
  }

  if (estado === "error") {
    return (
      <div className="pantalla-carga">
        <WifiOff size={40} strokeWidth={1.6} />
        <p>No pudimos conectar con el servidor.</p>
        <button className="btn btn--primario" onClick={cargar}>
          Reintentar
        </button>
      </div>
    );
  }

  return <Reinicio />;
}

function Reinicio() {
  const sesionInicial = leerSesionGuardada();
  const suscripcionInicial = (() => {
    const s = sesionInicial?.suscripcion;
    if (!s) return null;
    const planResuelto =
      buscarPlan(s.planId) ?? s.plan ?? resolverPlanDeUsuario(s);
    const planIdResuelto = planResuelto?.id ?? s.planId ?? null;
    return {
      ...s,
      planId: planIdResuelto,
      plan: planResuelto ?? s.plan ?? null,
      periodo: s.periodo ?? s.frecuencia ?? sesionInicial?.periodo ?? "mensual",
    };
  })();

  const [pagina, setPagina] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("vista") === "suscripciones") return "suscripciones";
    return suscripcionInicial ? "categorias" : "inicio";
  });
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState(() => {
    if (!suscripcionInicial) return null;
    const modulos = sesionInicial?.modulosComprados || [];
    return modulos.includes("finanzas")
      ? "finanzas"
      : modulos[0] || CATEGORIAS[0]?.id || "finanzas";
  });

  // --- Pastilla (Roja / Azul): se elige después de pagar, solo sirve de estadística ---
  const [pastilla, setPastilla] = useState(
    () => localStorage.getItem("reinicio_pastilla") || "",
  );

  // --- Estado de la República (se elige en el header) ---
  const [estadoRep, setEstadoRep] = useState(leerEstado);
  const cambiarEstado = (e) => {
    setEstadoRep(e);
    guardarEstado(e);
  };

  // --- Video de bienvenida (después de la pastilla, antes de llevarte al curso) ---
  const [bienvenidaAbierta, setBienvenidaAbierta] = useState(false);

  // --- Modal de iniciar sesión ---
  const [loginAbierto, setLoginAbierto] = useState(false);

  // --- Suscripcion, módulos comprados y upsell ---
  const [suscripcion, setSuscripcion] = useState(() => suscripcionInicial);
  const [modulosComprados, setModulosComprados] = useState(
    () => sesionInicial?.modulosComprados ?? [],
  );
  const [periodo, setPeriodo] = useState(
    () => sesionInicial?.periodo ?? "mensual",
  );
  const [planEnCheckout, setPlanEnCheckout] = useState(null);
  const [upsellAbierto, setUpsellAbierto] = useState(false);
  const [upsellPendiente, setUpsellPendiente] = useState(false);
  // Categoría del contenido que intentabas abrir antes de ir a pagar (para llevarte ahí después)
  const [categoriaPendiente, setCategoriaPendiente] = useState(null);

  // --- Ventanas y avisos ---
  const [itemAbierto, setItemAbierto] = useState(null);

  const [ultimoItem, setUltimoItem] = useState(
    () =>
      [...VIDEOS, ...TEXTO_PLANO].sort(
        (a, b) => nivelDe(a.planRequerido) - nivelDe(b.planRequerido),
      )[0] ?? null,
  );
  const [ayudaAbierta, setAyudaAbierta] = useState(false);
  const [toast, setToast] = useState("");

  const planUsuario = suscripcion?.planId ?? null;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  // Se llama desde el checkout, después de confirmar el SPEI: guarda la pastilla y abre el video de bienvenida.
  const elegirPastilla = (tipo) => {
    setPastilla(tipo);
    try {
      localStorage.setItem("reinicio_pastilla", tipo);
    } catch {
      // sin almacenamiento disponible: se ignora
    }
    setPlanEnCheckout(null);
    setBienvenidaAbierta(true);
  };

  // Al terminar el video: te lleva al módulo comprado (solo si está desbloqueado).
  const terminarBienvenida = () => {
    setBienvenidaAbierta(false);
    const plan = suscripcion?.planId ?? null;
    const pendiente =
      categoriaPendiente &&
      moduloDesbloqueado(categoriaPendiente, modulosComprados, plan)
        ? categoriaPendiente
        : null;
    const destino =
      pendiente ??
      CATEGORIAS.find((c) => moduloDesbloqueado(c.id, modulosComprados, plan))
        ?.id ??
      "todas";
    navegar("categorias", destino);
    setToast(
      pastilla === "roja"
        ? "Elegiste la píldora roja: cambio profundo"
        : "Elegiste la píldora azul: recuperación",
    );

    if (upsellPendiente) {
      setUpsellPendiente(false);
      setUpsellAbierto(true);
    }
  };

  // Click en un módulo o video bloqueado: lleva a elegir un plan con ese módulo ya marcado.
  const solicitarCompra = (mod) => {
    setCategoriaPendiente(mod?.id ?? mod?.categoria ?? null);
    const planBase = PLANES[0];
    if (planBase) setPlanEnCheckout(planBase);
    else navegar("suscripciones");
  };

  const irASeccion = (id) => {
    if (id === "inicio") window.scrollTo({ top: 0, behavior: "smooth" });
    else
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const navegar = (destino, cat) => {
    setBusqueda("");
    if (destino !== "suscripciones") setCategoriaPendiente(null);
    setPagina(destino);
    if (cat) setCategoria(cat);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const abrirItem = (item) => {
    setItemAbierto(item);
    if (puedeVer(planUsuario, item.planRequerido)) setUltimoItem(item);
  };

  const irAPlanes = () => {
    setCategoriaPendiente(itemAbierto?.categoria ?? null);
    setItemAbierto(null);
    navegar("suscripciones");
  };

  const cerrarItem = useCallback(() => setItemAbierto(null), []);
  const cerrarAyuda = useCallback(() => setAyudaAbierta(false), []);
  const cerrarCheckout = useCallback(() => setPlanEnCheckout(null), []);
  const cerrarLogin = useCallback(() => setLoginAbierto(false), []);

  const loginExitoso = (datos) => {
    const u = datos?.usuario || datos || {};
    const planObj = resolverPlanDeUsuario(u);
    const planId = planObj?.id ?? "plus";
    const freq = u.frecuencia === "anual" ? "anual" : "mensual";

    const limite = Math.min(limiteModulos(planObj), CATEGORIAS.length);
    const guardados = Array.isArray(u.modulos_elegidos)
      ? u.modulos_elegidos.filter(Boolean)
      : [];
    const modulosHabilitados =
      limite >= CATEGORIAS.length
        ? CATEGORIAS.map((c) => c.id)
        : guardados.length > 0
          ? guardados.slice(0, Math.max(1, limite))
          : CATEGORIAS.slice(0, Math.max(1, limite)).map((c) => c.id);

    const subData = {
      id: u.id,
      nombre: u.nombre,
      correo: u.correo,
      planId,
      plan: planObj,
      periodo: freq,
      estado: u.estado || "activa",
      token: datos?.token || null,
    };

    const tieneFinanzas = CATEGORIAS.some((c) => c.id === "finanzas");
    const categoriaDestino =
      (tieneFinanzas &&
      moduloDesbloqueado("finanzas", modulosHabilitados, planId)
        ? "finanzas"
        : modulosHabilitados.find((id) =>
            moduloDesbloqueado(id, modulosHabilitados, planId),
          )) ||
      CATEGORIAS[0]?.id ||
      "todas";

    setSuscripcion(subData);
    setModulosComprados(modulosHabilitados);
    setPeriodo(freq);
    setLoginAbierto(false);
    setBusqueda("");
    setCategoriaPendiente(null);
    setCategoria(categoriaDestino);
    setPagina("categorias");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setToast(`Bienvenido de nuevo, ${u.nombre || "suscriptor"}`);

    guardarSesionEnStorage({
      suscripcion: subData,
      modulosComprados: modulosHabilitados,
      periodo: freq,
    });
  };

  const pagoExitoso = (sub) => {
    const planResuelto =
      buscarPlan(sub?.planId) ?? sub?.plan ?? resolverPlanDeUsuario(sub);
    const planIdResuelto = planResuelto?.id ?? sub?.planId ?? null;
    const periodoResuelto = sub?.periodo ?? sub?.frecuencia ?? periodo;
    const subNormalizada = {
      ...sub,
      planId: planIdResuelto,
      plan: planResuelto ?? sub?.plan ?? null,
      periodo: periodoResuelto,
    };

    setSuscripcion(subNormalizada);

    const comprados = Array.isArray(sub?.modulosComprados)
      ? sub.modulosComprados
      : Array.isArray(sub?.modulos)
        ? sub.modulos
        : sub?.moduloId
          ? [sub.moduloId]
          : categoriaPendiente
            ? [categoriaPendiente]
            : [];

    const fusionadosModulos = [...modulosComprados, ...comprados].filter(
      Boolean,
    );
    const unicosModulos = [
      ...new Set(
        fusionadosModulos.map((id) => String(id).toLowerCase().trim()),
      ),
    ];
    setModulosComprados(unicosModulos);

    guardarSesionEnStorage({
      suscripcion: subNormalizada,
      modulosComprados: unicosModulos,
      periodo: periodoResuelto,
    });

    const planComprado = planResuelto;
    setToast(`Suscripción activa: ${planComprado?.nombre ?? ""}`);

    const planCompleto = PLANES[PLANES.length - 1];
    if (
      planCompleto &&
      planComprado &&
      planComprado.id !== planCompleto.id &&
      planComprado.nivel === 2
    ) {
      setUpsellPendiente(true);
    }
  };

  const cancelarSuscripcion = async () => {
    try {
      await cancelarSuscripcionApi(suscripcion?.token);
    } catch {
      // si falla la red, igual limpiamos la sesión local
    }
    setSuscripcion(null);
    setModulosComprados([]);
    guardarSesionEnStorage(null);
    setToast("Suscripción cancelada");
  };

  const cerrarSesion = () => {
    setSuscripcion(null);
    setModulosComprados([]);
    guardarSesionEnStorage(null);
    navegar("inicio");
    setToast("Sesión cerrada");
  };

  const esTextoPlanoAbierto = itemAbierto
    ? "imagenUrl" in itemAbierto || "pdfUrl" in itemAbierto
    : false;
  const indiceVideoAbierto =
    itemAbierto && !esTextoPlanoAbierto
      ? VIDEOS.findIndex((v) => v.id === itemAbierto.id)
      : -1;
  const videoAnterior =
    indiceVideoAbierto > 0 ? VIDEOS[indiceVideoAbierto - 1] : null;
  const videoSiguiente =
    indiceVideoAbierto >= 0 && indiceVideoAbierto < VIDEOS.length - 1
      ? VIDEOS[indiceVideoAbierto + 1]
      : null;

  // La página de ventas se ve en Inicio mientras no haya un plan activo.
  const mostrarVentas = pagina === "inicio" && !planUsuario && !busqueda.trim();

  const renderPagina = () => {
    if (busqueda.trim()) {
      return (
        <Resultados
          busqueda={busqueda}
          planUsuario={planUsuario}
          modulosComprados={modulosComprados}
          onAbrirVideo={abrirItem}
          onSolicitarCompra={solicitarCompra}
          onLimpiar={() => setBusqueda("")}
        />
      );
    }
    switch (pagina) {
      case "suscripciones":
        return (
          <Suscripciones
            planUsuario={planUsuario}
            periodo={periodo}
            onCambiarPeriodo={setPeriodo}
            onElegirPlan={setPlanEnCheckout}
          />
        );
      case "nuevo":
        return (
          <Nuevo
            planUsuario={planUsuario}
            onAbrirVideo={abrirItem}
            pastilla={pastilla}
          />
        );
      case "categorias":
        return (
          <Categorias
            categoria={categoria}
            planUsuario={planUsuario}
            modulosComprados={modulosComprados}
            onAbrirVideo={abrirItem}
            onCambiarCategoria={setCategoria}
            onNavegar={navegar}
            onSolicitarCompra={solicitarCompra}
            estado={estadoRep}
            onEstado={cambiarEstado}
            pastilla={pastilla}
          />
        );
      case "banco-ayuda":
        return <BancoAyuda />;
      default:
        if (!planUsuario) {
          return (
            <Ventas
              planUsuario={planUsuario}
              onNavegar={navegar}
              onElegirPlan={setPlanEnCheckout}
              onIrSeccion={irASeccion}
              modulosComprados={modulosComprados}
            />
          );
        }
        return (
          <Categorias
            categoria={categoria}
            planUsuario={planUsuario}
            modulosComprados={modulosComprados}
            onAbrirVideo={abrirItem}
            onCambiarCategoria={setCategoria}
            onNavegar={navegar}
            onSolicitarCompra={solicitarCompra}
            estado={estadoRep}
            onEstado={cambiarEstado}
            pastilla={pastilla}
          />
        );
    }
  };

  return (
    <div className="app">
      {mostrarVentas ? (
        <MenuVentas
          planUsuario={planUsuario}
          estado={estadoRep}
          onEstado={cambiarEstado}
          onAyuda={() => setAyudaAbierta(true)}
          onIrSeccion={irASeccion}
          onIrPlanes={() => navegar("suscripciones")}
          onAbrirLogin={() => setLoginAbierto(true)}
        />
      ) : (
        <>
          <Header
            busqueda={busqueda}
            onBuscar={setBusqueda}
            onElegirCategoria={(catId) => navegar("categorias", catId)}
            onInicio={() => navegar(planUsuario ? "categorias" : "inicio")}
            onAyuda={() => setAyudaAbierta(true)}
            planUsuario={planUsuario}
            suscripcion={suscripcion}
            onIrPlanes={() => navegar("suscripciones")}
            onCancelar={cancelarSuscripcion}
            onCerrarSesion={cerrarSesion}
            estado={estadoRep}
            onEstado={cambiarEstado}
          />

          <NavBar
            pagina={busqueda.trim() ? null : pagina}
            categoria={categoria}
            planUsuario={planUsuario}
            onNavegar={navegar}
          />
        </>
      )}

      <main className="contenido">{renderPagina()}</main>

      <footer className="pie">
        <button
          type="button"
          className="enlace pie__enlace"
          onClick={() => navegar("banco-ayuda")}
        >
          <LifeBuoy size={16} aria-hidden="true" /> Banco de ayuda
        </button>
        <span>Reinicio</span>
      </footer>

      {loginAbierto && (
        <LoginModal onCerrar={cerrarLogin} onExito={loginExitoso} />
      )}

      {upsellAbierto && (
        <Modal
          titulo="Desbloquea todas las secciones"
          onCerrar={() => setUpsellAbierto(false)}
          ancho={480}
        >
          <p style={{ marginBottom: "1rem" }}>
            Ya diste el paso con 3 secciones. ¿Quieres aprovechar el paquete
            completo con las 6 secciones y acceso total?
          </p>
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              justifyContent: "flex-end",
            }}
          >
            <button
              className="btn"
              style={{ color: "#111827" }}
              onClick={() => setUpsellAbierto(false)}
            >
              Seguir con mi plan
            </button>
            <button
              className="btn btn--primario"
              onClick={() => {
                setUpsellAbierto(false);
                const planCompleto = PLANES[PLANES.length - 1];
                if (planCompleto) setPlanEnCheckout(planCompleto);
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
          moduloInicial={categoriaPendiente ?? ""}
          onCerrar={cerrarCheckout}
          onExito={pagoExitoso}
          onPastilla={elegirPastilla}
        />
      )}

      {itemAbierto &&
        (esTextoPlanoAbierto ? (
          <TextoPlanoModal
            item={itemAbierto}
            planUsuario={planUsuario}
            onCerrar={cerrarItem}
            onIrPlanes={irAPlanes}
          />
        ) : (
          <VideoModal
            video={itemAbierto}
            planUsuario={planUsuario}
            onCerrar={cerrarItem}
            onIrPlanes={irAPlanes}
            onAnterior={videoAnterior ? () => abrirItem(videoAnterior) : null}
            onSiguiente={
              videoSiguiente ? () => abrirItem(videoSiguiente) : null
            }
          />
        ))}

      {bienvenidaAbierta && <VideoBienvenida onTerminar={terminarBienvenida} />}

      {ayudaAbierta && <AyudaModal onCerrar={cerrarAyuda} />}

      <Toast mensaje={toast} />
    </div>
  );
}
