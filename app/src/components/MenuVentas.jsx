import { Power } from "lucide-react";

const sinAccion = () => {};

// Menú de la página de ventas: Inicio, Módulos, Planes, FAQ, Iniciar sesión y Suscribirme.
export default function MenuVentas({
  onAyuda,
  onIrSeccion,
  onAbrirLogin = sinAccion,
}) {
  return (
    <header className="ventas-barra">
      <button
        type="button"
        className="ventas-barra__logo"
        onClick={() => onIrSeccion("inicio")}
        aria-label="Reinicio, ir al inicio"
      >
        <Power size={34} strokeWidth={2.6} aria-hidden="true" />
        <span>REINICIO</span>
      </button>

      <nav className="ventas-barra__menu" aria-label="Menú principal">
        <button type="button" onClick={() => onIrSeccion("inicio")}>
          Inicio
        </button>
        <button type="button" onClick={() => onIrSeccion("modulos")}>
          Módulos
        </button>
        <button type="button" onClick={() => onIrSeccion("planes")}>
          Planes
        </button>
        <button type="button" onClick={onAyuda}>
          FAQ
        </button>
      </nav>

      <div className="ventas-barra__acciones">
        <button
          type="button"
          className="btn btn--secundario"
          onClick={onAbrirLogin}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          className="btn btn--primario"
          onClick={() => onIrSeccion("planes")}
        >
          Suscribirme
        </button>
      </div>
    </header>
  );
}