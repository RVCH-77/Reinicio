import { useEffect } from "react";
import { X } from "lucide-react";

// Ventana base: cierra con Esc o clic en el fondo (salvo que "bloqueado" esté activo)
export default function Modal({
  titulo,
  onCerrar,
  bloqueado = false,
  ancho = 560,
  children,
}) {
  useEffect(() => {
    const tecla = (e) => {
      if (e.key === "Escape" && !bloqueado) onCerrar();
    };
    document.addEventListener("keydown", tecla);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tecla);
      document.body.style.overflow = "";
    };
  }, [onCerrar, bloqueado]);

  return (
    <div
      className="modal-fondo"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !bloqueado) onCerrar();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        style={{ maxWidth: ancho }}
      >
        <div className="modal__cabecera">
          <h2 className="modal__titulo">{titulo}</h2>
          <button
            className="icono-btn"
            onClick={onCerrar}
            disabled={bloqueado}
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
