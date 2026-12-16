import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Brain,
  Check,
  Dumbbell,
  Info,
  Target,
  Users,
} from "lucide-react";
import ModuloCard from "../components/ModuloCard";
import VideosDestacados from "../components/VideosDestacados";
import { CATEGORIAS, PLANES } from "../data/cursos";
import { formatoMXN } from "../utils/acceso";

const PILARES = [
  [Brain, "Claridad mental"],
  [Dumbbell, "Fuerza emocional"],
  [Target, "Propósito de vida"],
  [Users, "Relaciones sanas"],
  [BarChart3, "Equilibrio personal"],
];

const PLANES_BASE = [
  {
    id: "estandar",
    nombre: "Plan estándar",
    precioMensual: 50,
    nivel: 1,
    beneficios: [
      "1 módulo a tu elección",
      "Acceso a Banco de ayuda",
      "Calidad HD",
      "1 dispositivo a la vez",
    ],
  },
  {
    id: "plus",
    nombre: "Plan plus",
    precioMensual: 100,
    nivel: 2,
    beneficios: [
      "Hasta 3 módulos a tu elección",
      "Acceso a Banco de ayuda",
      "Calidad HD",
      "Descargas sin conexión",
      "2 dispositivos a la vez",
    ],
  },
  {
    id: "premium",
    nombre: "Plan premium",
    precioMensual: 200,
    nivel: 3,
    beneficios: [
      "Todos los módulos",
      "Acceso a Banco de ayuda",
      "Material descargable",
      "Constancia al terminar",
      "4 dispositivos a la vez",
    ],
  },
];

export default function Ventas({
  planUsuario,
  onNavegar,
  onElegirPlan,
  onIrSeccion,
}) {
  const [sinBanner, setSinBanner] = useState(false);

  const planes = PLANES_BASE.map((base, idx) => {
    const desdeCatalogo = Array.isArray(PLANES)
      ? PLANES.find((p) => p.id === base.id) || PLANES[idx]
      : null;
    return {
      ...base,
      ...(desdeCatalogo || {}),
      nombre: base.nombre,
      precioMensual: base.precioMensual,
      beneficios: base.beneficios,
    };
  });

  return (
    <div className="ventas">
      <section className="ventas-banner" id="inicio" aria-label="Presentación">
        <div className="ventas-banner__texto">
          <span className="ventas-banner__etiqueta">
            Relaciones · Propósito · Equilibrio
          </span>
          <h1>
            Vuelve a tu centro.
            <strong>Recupera tu poder.</strong>
          </h1>
          <p>
            Una guía para acompañarte, como hombre, en tus momentos más oscuros
            de relación de pareja.
          </p>
          <button
            type="button"
            className="btn btn--primario ventas-banner__cta"
            onClick={() => onIrSeccion("planes")}
          >
            Comienza tu Reinicio <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
        {!sinBanner && (
          <img
            className="ventas-banner__imagen"
            src="/img/banner.jpg"
            alt=""
            onError={() => setSinBanner(true)}
          />
        )}
      </section>

      <ul className="ventas-pilares">
        {PILARES.map(([Icono, texto]) => (
          <li key={texto}>
            <Icono size={20} aria-hidden="true" /> {texto}
          </li>
        ))}
      </ul>

      <section
        className="ventas-seccion ventas-mensaje"
        aria-label="Qué es Reinicio"
      >
        <h3 style={{ fontSize: "1.05rem", lineHeight: 1.35, color: "#ffffff" }}>
          Este espacio{" "}
          <em style={{ color: "#22c55e", fontStyle: "normal" }}>
            no promueve el separatismo ni la superioridad entre géneros.
          </em>
        </h3>
        <div className="ventas-mensaje__texto">
          <p style={{ fontSize: "1.2rem", lineHeight: 1.55 }}>
            Es una guía para acompañarte a ti, como hombre, en tus momentos más
            oscuros de relación de pareja.
          </p>
          <p style={{ fontSize: "1.08rem", lineHeight: 1.65 }}>
            <strong>REINICIO</strong> no es un discurso de motivación ni otro
            programa de desarrollo personal.
          </p>
          <p style={{ fontSize: "1.08rem", lineHeight: 1.65 }}>
            <strong>REINICIO</strong> es un mapeo mental para encontrar tu
            propósito y recuperar lo que perdiste en el camino.
          </p>
          <p style={{ fontSize: "1.08rem", lineHeight: 1.65 }}>
            Ser hombre no es fácil. Cargas con la presión de proveer a tu
            familia, sostener una imagen, mantenerte fuerte y atractivo, ser
            fiel y guardarte tus debilidades porque sientes que a nadie le
            importa, o hasta podrían usarlo en tu contra. Enfrentas decisiones
            difíciles en soledad porque no puedes darte el lujo de mostrarte
            débil ante tus hijos.
          </p>
        </div>
      </section>

      <section className="ventas-pregunta" aria-label="Una pregunta para ti">
        <h2>
          ¿Alguna vez te has preguntado si realmente amas a tu pareja o si solo
          temes la soledad?
        </h2>
        <div>
          <p>Ya sea que:</p>
          <ol>
            <li>Estés pensando en terminar tu relación.</li>
            <li>Que te hayan dejado tu pareja.</li>
            <li>Que tengas miedo a estar solo.</li>
          </ol>
        </div>
      </section>

      <section
        className="ventas-seccion ventas-necesitas"
        aria-label="Lo que necesitas"
      >
        <h2>
          REINICIO… <em>Es lo que necesitas.</em>
        </h2>
        <p style={{ color: "#ffffff" }}>
          Entiende esto: La persona de la que te enamoraste y la que se enamoró
          de ti ya no son las mismas, aunque creas que sí, has cambiado, y de
          ahí nacen los desacuerdos y las frustraciones. La respuesta no es
          salir a buscarla, sino mirar dentro de tu ser y descubrir qué parte de
          ti se rompió. No la extrañarás a ella, extrañarás lo que sentías
          cuando estaba.
        </p>
        <p style={{ color: "#ffffff" }}>
          Con su presencia tu ansiedad bajaba, te sentías elegido, validado y
          suficiente… Eso te volvió adicto. Hoy no solo te falta ella, te falta
          el efecto que tenía sobre ti. Tu mente no busca regresar con una
          persona, busca volver a sentirse en calma. Y ahí está la trampa:
          puedes buscar a otra mujer que te calme el dolor temporalmente, o…
          Puedes sanar la herida que te hace caer en lo mismo.
        </p>
        <p className="ventas-lema" style={{ color: "#ffffff" }}>
          El hombre que despierta no vuelve a rogar por la dosis.
          <strong>Aprende a ser tu propio centro, con Reinicio.</strong>
        </p>
      </section>

      <section className="ventas-seccion" id="modulos" aria-label="Módulos">
        <h2>
          Explora nuestros <em>{CATEGORIAS.length || 6} módulos</em>
        </h2>
        <p className="ventas-seccion__sub">
          Herramientas prácticas para reconstruirte y avanzar.
        </p>
        <div className="modulos-grid modulos-grid--fila ventas-modulos">
          {CATEGORIAS.map((c) => (
            <ModuloCard
              key={c.id}
              compacto
              categoria={c}
              bloqueado
              onClick={() => onIrSeccion("planes")}
            />
          ))}
        </div>
      </section>

      <VideosDestacados
        planUsuario={planUsuario}
        onBloqueado={() => onIrSeccion("planes")}
      />

      <section className="ventas-seccion" id="planes" aria-label="Planes">
        <h2>Elige el plan ideal para ti</h2>
        <p className="ventas-seccion__sub">
          Accede a contenido de calidad y comienza tu transformación hoy.
        </p>
        <div className="ventas-planes">
          {planes.map((plan, i) => {
            const popular = i === 1;
            return (
              <article
                key={plan.id}
                className={
                  "ventas-plan" + (popular ? " ventas-plan--popular" : "")
                }
              >
                {popular && (
                  <span className="ventas-plan__insignia">Más popular</span>
                )}
                <h3>{plan.nombre}</h3>
                <p className="ventas-plan__precio">
                  <strong>{formatoMXN(plan.precioMensual)}</strong> MXN/mes
                </p>
                <ul>
                  {plan.beneficios.map((b) => (
                    <li key={b}>
                      <Check size={16} aria-hidden="true" /> {b}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={
                    "btn btn--ancho " +
                    (popular ? "btn--primario" : "btn--secundario")
                  }
                  onClick={() => onElegirPlan(plan)}
                >
                  Suscribirme
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <p className="ventas-aviso">
        <Info size={16} aria-hidden="true" />
        <span>
          <strong>REINICIO</strong> es un espacio para hombres HETEROSEXUALES en
          situaciones de crisis de relación de pareja, creado a partir de
          diversas fuentes, sintetizadas y estructuradas con información útil,
          las cuales son de exclusiva responsabilidad de quienes las emiten y no
          representan necesariamente el pensamiento o postura de REINICIO.
        </span>
      </p>
    </div>
  );
}