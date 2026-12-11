import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, MapPin } from "lucide-react";
import { ESTADOS } from "../data/estados";

// Selector de estado de la República (los 32), para el header y la página de ventas.
export default function SelectorEstado({ estado, onCambiar }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setAbierto(false);
    };
    const tecla = (e) => {
      if (e.key === "Escape") setAbierto(false);
    };
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  return (
    <div className="selector-estado" ref={ref}>
      <button
        type="button"
        className="selector-estado__boton"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        onClick={() => setAbierto((v) => !v)}
      >
        <MapPin size={15} aria-hidden="true" />
        <span>{estado || "Selecciona tu estado"}</span>
        <ChevronDown size={15} aria-hidden="true" />
      </button>

      {abierto && (
        <ul
          className="desplegable selector-estado__lista"
          role="listbox"
          aria-label="Estados de la República"
        >
          {ESTADOS.map((e) => (
            <li key={e} role="option" aria-selected={e === estado}>
              <button
                type="button"
                className={
                  "desplegable__item" +
                  (e === estado ? " desplegable__item--activo" : "")
                }
                onClick={() => {
                  onCambiar(e);
                  setAbierto(false);
                }}
              >
                {e}
                {e === estado && <Check size={14} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
