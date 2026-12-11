import { useEffect, useRef, useState } from "react";
import { ArrowRight, X, SkipForward } from "lucide-react";

const FUENTES_BIENVENIDA = [
  "/bienvenida.mp4",
  "/img/bienvenida.mp4",
  "/videos/bienvenida.mp4",
];

export default function VideoBienvenida({ onTerminar }) {
  const [indiceFuente, setIndiceFuente] = useState(0);
  const [error, setError] = useState(false);
  const video = useRef(null);

  const continuar = () => {
    try {
      video.current?.pause();
    } catch {
      /* sin video */
    }
    onTerminar();
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const tecla = (e) => {
      if (e.key === "Escape") onTerminar();
    };
    document.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", tecla);
    };
  }, [onTerminar]);

  const manejarErrorVideo = () => {
    if (indiceFuente + 1 < FUENTES_BIENVENIDA.length) {
      setIndiceFuente((prev) => prev + 1);
      setError(false);
    } else {
      setError(true);
    }
  };

  const fuenteActual = FUENTES_BIENVENIDA[indiceFuente];

  return (
    <div className="modal-fondo">
      <div
        className="modal bienvenida"
        role="dialog"
        aria-modal="true"
        aria-label="Video de bienvenida"
        style={{ maxWidth: 860 }}
      >
        <div className="modal__cabecera">
          <h2 className="modal__titulo">Bienvenido a Reinicio</h2>
          <div className="bienvenida__acciones">
            <button
              type="button"
              className="btn btn--secundario bienvenida__omitir"
              onClick={continuar}
            >
              <SkipForward size={16} aria-hidden="true" /> Omitir video
            </button>
            <button
              type="button"
              className="icono-btn"
              onClick={continuar}
              aria-label="Cerrar video"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {error ? (
          <p className="bienvenida__error" role="alert">
            No pudimos cargar el video de bienvenida (
            <code>/bienvenida.mp4</code>
            ). Verifica que exista en <code>app/public/bienvenida.mp4</code> y
            sea un MP4 válido (H.264/AAC), o continúa a tu curso.
          </p>
        ) : (
          <video
            key={fuenteActual}
            ref={video}
            className="bienvenida__video"
            src={fuenteActual}
            controls
            autoPlay
            playsInline
            controlsList="nodownload"
            onError={manejarErrorVideo}
          />
        )}

        <button
          type="button"
          className="btn btn--primario btn--ancho"
          onClick={continuar}
        >
          Ir a mi curso <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}