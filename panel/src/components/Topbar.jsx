import { Power, ExternalLink, LogOut, Film, MapPin } from "lucide-react";

// En desarrollo la app corre aparte (5173); en el servidor vive en la raíz del mismo sitio
const URL_APP =
  import.meta.env.VITE_APP_URL ||
  (import.meta.env.DEV ? "http://localhost:5173" : "/");

export default function Topbar({
  usuario,
  vista = "videos",
  onCambiarVista,
  onCerrarSesion,
}) {
  return (
    <header className="topbar">
      <div className="marca">
        <Power
          size={30}
          strokeWidth={2.6}
          className="marca__logo"
          aria-hidden="true"
        />
        <span className="marca__nombre">Reinicio</span>
        <span className="marca__etiqueta">Panel</span>
      </div>

      <nav className="topbar__nav" aria-label="Secciones del panel">
        <button
          type="button"
          className={`btn btn--fantasma ${vista === "videos" ? "is-activo" : ""}`}
          onClick={() => onCambiarVista?.("videos")}
        >
          <Film size={16} aria-hidden="true" />
          <span>Videos</span>
        </button>

        <button
          type="button"
          className={`btn btn--fantasma ${vista === "documento-estado" ? "is-activo" : ""}`}
          onClick={() => onCambiarVista?.("documento-estado")}
        >
          <MapPin size={16} aria-hidden="true" />
          <span>Documento por estado</span>
        </button>
      </nav>

      <div className="topbar__acciones">
        <a
          className="btn btn--fantasma"
          href={URL_APP}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={16} />{" "}
          <span className="ocultar-movil">Ver app</span>
        </a>
        <span className="topbar__usuario ocultar-movil">{usuario}</span>
        <button
          className="icono-btn"
          onClick={onCerrarSesion}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}
