import { Fragment, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

const OPCIONES = [
  {
    id: "roja",
    etiqueta: "Pastilla roja",
    titulo: "Quiero un cambio en mi vida",
    texto:
      "Eliges la píldora roja... y te enseño lo profunda que es la madriguera del conejo.",
  },
  {
    id: "azul",
    etiqueta: "Pastilla azul",
    titulo: "Quiero recordarme",
    texto:
      "Eliges la píldora azul... la historia continúa, te despiertas en tu cama y trabajas en recuperarte.",
  },
];

// Se muestra justo después de pagar. La elección solo sirve de estadística:
// al confirmarla corre la animación y se llama onElegir(tipo) para llevar al curso.
export default function PastillaElegir({ onElegir }) {
  const [sinImagen, setSinImagen] = useState(false);
  const [seleccion, setSeleccion] = useState(null);
  const [confirmando, setConfirmando] = useState(false);
  const temporizador = useRef(null);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  const confirmar = () => {
    if (!seleccion || confirmando) return;
    setConfirmando(true);
    const reducirMovimiento = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    temporizador.current = setTimeout(
      () => onElegir(seleccion),
      reducirMovimiento ? 200 : 1500,
    );
  };

  return (
    <div
      className={"pastillas" + (confirmando ? " pastillas--confirmando" : "")}
      data-eleccion={confirmando ? seleccion : undefined}
    >
      <p className="pastillas__intro">
        La píldora roja o la azul no son decisiones para toda la vida; dependen
        de tu momento y situación actual. No somos jueces para decirte cuál
        elegir, pero hoy puedes tomar una y más adelante cambiar si lo
        necesitas.
      </p>

      <div
        className={
          "pastillas__opciones" +
          (sinImagen ? "" : " pastillas__opciones--imagen")
        }
        role="radiogroup"
        aria-label="Elige tu camino"
      >
        {OPCIONES.map((o, i) => (
          <Fragment key={o.id}>
            {/* Imagen central de las pastillas: app/public/img/pastillas.jpg */}
            {i === 1 && !sinImagen && (
              <img
                className="pastillas__imagen"
                src="/img/pastillas.jpg"
                alt=""
                onError={() => setSinImagen(true)}
              />
            )}
            <button
              type="button"
              role="radio"
              aria-checked={seleccion === o.id}
              disabled={confirmando}
              className={
                "pastilla pastilla--" +
                o.id +
                (seleccion === o.id ? " pastilla--activa" : "") +
                (confirmando && seleccion !== o.id
                  ? " pastilla--descartada"
                  : "")
              }
              onClick={() => setSeleccion(o.id)}
            >
              <span className="capsula" aria-hidden="true" />
              <span className="pastilla__etiqueta">{o.etiqueta}</span>
              <strong className="pastilla__titulo">{o.titulo}</strong>
              <span className="pastilla__texto">{o.texto}</span>
            </button>
          </Fragment>
        ))}
      </div>

      {seleccion && !confirmando && (
        <p className="pastillas__confirma">(confirma tu decisión)</p>
      )}

      <button
        type="button"
        className="btn btn--primario btn--ancho"
        disabled={!seleccion || confirmando}
        onClick={confirmar}
      >
        {confirmando ? (
          "Entrando a tus cursos"
        ) : (
          <>
            <Check size={18} /> Confirmar decisión
          </>
        )}
      </button>

      {confirmando && (
        <span className="pastillas__destello" aria-hidden="true" />
      )}
    </div>
  );
}
