import { useEffect, useState } from "react";
import { FolderOpen, ChevronDown, FileText, Download } from "lucide-react";
import SelectorEstado from "../components/SelectorEstado";
import { urlDescarga } from "../utils/descargas";
import FilaVideos from "../components/FilaVideos";
import ModuloCard from "../components/ModuloCard";
import ModuloVista from "../components/ModuloVista";
import { moduloDesbloqueado } from "../utils/acceso";
import { CATEGORIAS, VIDEOS, TEXTO_PLANO } from "../data/cursos";

const normalizar = (t = "") =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const SUBMENUS_JURIDICO = [
  "Elegir un buen abogado",
  "Ley Igualdad Hombres",
  "Ley Civil",
  "Ley Penal",
];

const CAPITULOS_LEY = [
  {
    id: 1,
    titulo: "Capítulo 1",
    contenido: "Disposiciones generales y ámbito de aplicación.",
  },
  {
    id: 2,
    titulo: "Capítulo 2",
    contenido: "Derechos, obligaciones y capacidad jurídica.",
  },
  {
    id: 3,
    titulo: "Capítulo 3",
    contenido: "Actos jurídicos, validez y nulidad.",
  },
  {
    id: 4,
    titulo: "Capítulo 4",
    contenido:
      "Artículo 8°.- Los actos ejecutados contra el tenor de las leyes prohibitivas o de interés público serán nulos, excepto en los casos en que la ley ordene lo contrario.\nArtículo 9°.- La ley sólo queda abrogada o derogada por otra posterior que así lo declare expresamente.\nArtículo 10.- Contra la observancia de la ley no puede alegarse desuso, costumbre o práctica en contrario.",
  },
  {
    id: 5,
    titulo: "Capítulo 5",
    contenido: "Procedimientos, plazos y recursos aplicables.",
  },
  {
    id: 6,
    titulo: "Capítulo 6",
    contenido: "Disposiciones complementarias y transitorias.",
  },
];

export default function Categorias({
  categoria,
  busqueda = "",
  planUsuario,
  modulosComprados = [],
  onAbrirVideo,
  onCambiarCategoria,
  onNavegar,
  onSolicitarCompra,
  estado = "",
  onEstado,
}) {
  const [subtema, setSubtema] = useState("");
  const [verTodos, setVerTodos] = useState(false);
  const [capituloAbierto, setCapituloAbierto] = useState(4);

  const q = normalizar(busqueda);
  const elegidas =
    categoria === "todas"
      ? CATEGORIAS
      : CATEGORIAS.filter((c) => c.id === categoria);

  const esJuridico =
    normalizar(categoria || "").includes("juridic") ||
    elegidas.some((c) => normalizar(c.nombre).includes("juridic"));

  useEffect(() => {
    setSubtema(esJuridico ? "Ley Civil" : "");
  }, [categoria, esJuridico]);

  const ramaJuridica = subtema === "Ley Penal" ? "Penal" : "Civil";

  // PDFs del módulo Jurídico asignados al estado elegido (campo "estado" del documento).
  const pdfsDelEstado = estado
    ? TEXTO_PLANO.filter((d) => {
        if (!d.pdfUrl) return false;
        const asignados = Array.isArray(d.estado) ? d.estado : [d.estado];
        return asignados.some((e) => e && normalizar(e) === normalizar(estado));
      })
    : [];

  const handleClickModulo = (mod) => {
    const tieneAcceso = moduloDesbloqueado(
      mod.id,
      modulosComprados,
      planUsuario,
    );
    if (!tieneAcceso) {
      if (typeof onSolicitarCompra === "function") {
        onSolicitarCompra(mod);
      } else if (typeof onNavegar === "function") {
        onNavegar("suscripciones");
      }
      return;
    }
    if (mod.id === "banco-ayuda" && typeof onNavegar === "function") {
      onNavegar("banco-ayuda");
      return;
    }
    onCambiarCategoria(mod.id);
  };

  const categoriaActualDesbloqueada =
    categoria === "todas"
      ? false
      : moduloDesbloqueado(categoria, modulosComprados, planUsuario);

  const vistaModulo =
    categoria !== "todas" && elegidas.length > 0 && categoriaActualDesbloqueada;

  const filas = elegidas
    .filter(
      (c) =>
        categoria === "todas" ||
        moduloDesbloqueado(c.id, modulosComprados, planUsuario),
    )
    .map((c) => {
      const coincideCategoria = q && normalizar(c.nombre).includes(q);
      const todos = [
        ...(vistaModulo ? [] : VIDEOS.filter((v) => v.categoria === c.id)),
        ...TEXTO_PLANO.filter((tp) => tp.categoria === c.id),
      ];

      const elementos =
        !q || coincideCategoria
          ? todos
          : todos.filter((el) =>
              normalizar(`${el.titulo} ${el.descripcion ?? ""}`).includes(q),
            );

      return { ...c, elementos };
    })
    .filter((c) => c.elementos.length > 0);

  // Todos los módulos (incluido Banco de ayuda). Con módulos contratados se muestran solo esos;
  // sin plan se ven todos con candado. El enlace de abajo permite ver el resto.
  const TODOS_LOS_MODULOS = [
    { id: "banco-ayuda", nombre: "Banco de ayuda" },
    ...CATEGORIAS,
  ];
  const tieneModulos = TODOS_LOS_MODULOS.some((c) =>
    moduloDesbloqueado(c.id, modulosComprados, planUsuario),
  );
  const modulosVisibles =
    tieneModulos && !verTodos
      ? TODOS_LOS_MODULOS.filter((c) =>
          moduloDesbloqueado(c.id, modulosComprados, planUsuario),
        )
      : TODOS_LOS_MODULOS;

  return (
    <section aria-label="Cursos">
      <div className="explorar">
        <div className="explorar__cabecera">
          <div>
            <h1 className="explorar__titulo">Explora nuestros módulos</h1>
            <p className="explorar__texto">
              Cursos y contenidos para tu bienestar integral
            </p>
          </div>
        </div>

        <div className="modulos-grid modulos-grid--fila">
          {modulosVisibles.map((c) => {
            const desbloqueado = moduloDesbloqueado(
              c.id,
              modulosComprados,
              planUsuario,
            );
            return (
              <ModuloCard
                key={c.id}
                compacto
                categoria={c}
                activo={categoria === c.id && desbloqueado}
                bloqueado={!desbloqueado}
                onClick={() => handleClickModulo(c)}
              />
            );
          })}
        </div>
        {(tieneModulos &&
          modulosVisibles.length !== TODOS_LOS_MODULOS.length) ||
        verTodos ? (
          <div className="modulos-alternar">
            <button
              type="button"
              className="modulos-alternar__btn"
              onClick={() => setVerTodos((v) => !v)}
            >
              {verTodos ? "Ver solo mis módulos" : "Ver todos los módulos"}
            </button>
          </div>
        ) : null}
      </div>

      {vistaModulo && (
        <ModuloVista
          categoria={elegidas[0]}
          planUsuario={planUsuario}
          onAbrirVideo={onAbrirVideo}
        />
      )}

      {/* Controles de leyes: solo en Jurídico si está desbloqueado */}
      {esJuridico && categoria !== "todas" && categoriaActualDesbloqueada && (
        <div
          style={{
            margin: "1.25rem 0 2rem",
            padding: "1.25rem",
            borderRadius: "14px",
            border: "1px solid rgba(255,255,255,0.12)",
            background: "rgba(255,255,255,0.03)",
          }}
        >
          <div className="chips" style={{ marginBottom: "1rem" }}>
            {SUBMENUS_JURIDICO.map((sub) => (
              <button
                key={sub}
                type="button"
                className={"chip" + (subtema === sub ? " chip--activo" : "")}
                onClick={() => setSubtema(sub)}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="juridico__estado">
            <span className="juridico__estado-etiqueta">Estado</span>
            <SelectorEstado estado={estado} onCambiar={onEstado} />
          </div>

          <h3 style={{ marginBottom: "0.75rem", fontSize: "1.05rem" }}>
            {subtema || "Ley Civil"} — {estado || "Selecciona tu estado"} (
            {ramaJuridica})
          </h3>

          <div className="docs-estado" aria-live="polite">
            <h4 className="docs-estado__titulo">
              {estado
                ? `Documentos PDF de ${estado}`
                : "Documentos PDF por estado"}
            </h4>
            {!estado && (
              <p className="docs-estado__vacio">
                Elige un estado para ver y descargar sus documentos.
              </p>
            )}
            {estado && pdfsDelEstado.length === 0 && (
              <p className="docs-estado__vacio">
                Todavía no hay documentos para {estado}.
              </p>
            )}
            {pdfsDelEstado.map((d) => (
              <a
                key={d.id}
                className="docs-estado__item"
                href={urlDescarga(d.pdfUrl)}
                download
              >
                <FileText size={18} aria-hidden="true" />
                <span className="docs-estado__texto">
                  <strong>{d.titulo}</strong>
                  {d.descripcion && <small>{d.descripcion}</small>}
                </span>
                <Download size={16} aria-hidden="true" />
              </a>
            ))}
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}
          >
            {CAPITULOS_LEY.map((cap) => {
              const abierto = capituloAbierto === cap.id;
              return (
                <div
                  key={cap.id}
                  style={{
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    overflow: "hidden",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setCapituloAbierto(abierto ? null : cap.id)}
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "0.7rem 1rem",
                      background: "rgba(255,255,255,0.04)",
                      color: "#fff",
                      border: "none",
                      cursor: "pointer",
                      fontWeight: 600,
                    }}
                  >
                    <span>{cap.titulo}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        transform: abierto ? "rotate(180deg)" : "none",
                        transition: "transform 0.2s",
                      }}
                    />
                  </button>
                  {abierto && (
                    <div
                      style={{
                        padding: "0.85rem 1rem",
                        fontSize: "0.92rem",
                        lineHeight: 1.5,
                        whiteSpace: "pre-line",
                        opacity: 0.9,
                      }}
                    >
                      {cap.contenido}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {filas.length === 0 && !vistaModulo && (
        <div className="vacio">
          <FolderOpen size={44} strokeWidth={1.5} />
          <h2>Todavía no hay contenido aquí</h2>
          <p>
            {q
              ? "No encontramos catálogos ni recursos que coincidan con tu búsqueda."
              : "En cuanto se publiquen elementos de esta categoría los verás en esta sección."}
          </p>
        </div>
      )}

      {filas.map((c) => (
        <FilaVideos
          key={c.id}
          titulo={vistaModulo ? "Material complementario" : c.nombre}
          videos={c.elementos}
          planUsuario={planUsuario}
          onAbrir={onAbrirVideo}
        />
      ))}
    </section>
  );
}
