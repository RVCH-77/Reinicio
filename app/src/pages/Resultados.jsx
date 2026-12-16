import { Lock } from "lucide-react";
import { SearchX } from "lucide-react";
import VideoCard from "../components/VideoCard";
import TextoPlanoCard from "../components/TextoPlanoCard";
import { VIDEOS, TEXTO_PLANO } from "../data/cursos";
import { moduloDesbloqueado, nombreCategoria } from "../utils/acceso";

const normalizar = (t = "") =>
  String(t)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export default function Resultados({
  busqueda,
  planUsuario,
  modulosComprados = [],
  onAbrirVideo,
  onSolicitarCompra,
  onLimpiar,
}) {
  const q = normalizar(busqueda.trim());
  const todoContenido = [...VIDEOS, ...TEXTO_PLANO];

  const encontrados = todoContenido.filter((item) =>
    normalizar(
      `${item.titulo} ${item.descripcion} ${nombreCategoria(item.categoria)}`,
    ).includes(q),
  );

  if (!encontrados.length) {
    return (
      <section className="vacio">
        <SearchX size={44} strokeWidth={1.5} />
        <h2>No hay resultados que coincidan con “{busqueda}”</h2>
        <p>Prueba con otra palabra o con el nombre de una categoría.</p>
        <button className="btn btn--secundario" onClick={onLimpiar}>
          Limpiar búsqueda
        </button>
      </section>
    );
  }

  const estaBloqueado = (item) => {
    const modId = item?.categoria ?? item?.moduloId ?? item?.modulo;
    const modNombre = nombreCategoria(modId);
    const desbloqueado =
      moduloDesbloqueado(modId, modulosComprados, planUsuario) ||
      (modNombre &&
        moduloDesbloqueado(modNombre, modulosComprados, planUsuario));
    return !desbloqueado;
  };

  const manejarAccion = (item, bloqueado) => {
    if (bloqueado) {
      if (typeof onSolicitarCompra === "function") {
        onSolicitarCompra({
          id: item?.categoria ?? item?.moduloId ?? item?.modulo,
          categoria: item?.categoria,
        });
        return;
      }
    }
    onAbrirVideo(item);
  };

  return (
    <section aria-label="Resultados de búsqueda">
      <p className="resultados__conteo">
        {encontrados.length}{" "}
        {encontrados.length === 1 ? "resultado" : "resultados"} para “{busqueda}
        ”
      </p>
      <div className="resultados">
        {encontrados.map((item) => {
          const esTextoPlano = "imagenUrl" in item || "pdfUrl" in item;
          const bloqueado = estaBloqueado(item);
          const planEfectivo = bloqueado ? "bloqueado_sin_modulo" : planUsuario;

          return (
            <div
              key={`${esTextoPlano ? "tp" : "vid"}-${item.id}`}
              className={
                "resultado-item" +
                (bloqueado ? " resultado-item--bloqueado" : "")
              }
              style={{ position: "relative" }}
            >
              {bloqueado && (
                <span
                  className="resultado-item__candado"
                  title="Módulo no incluido en tu compra"
                  aria-label="Módulo bloqueado"
                  style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    zIndex: 3,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "4px 8px",
                    borderRadius: "999px",
                    background: "rgba(15, 23, 42, 0.88)",
                    color: "#f8fafc",
                    fontSize: "12px",
                    fontWeight: 600,
                    pointerEvents: "none",
                  }}
                >
                  <Lock size={13} aria-hidden="true" />
                  <span>Bloqueado</span>
                </span>
              )}

              <div
                style={
                  bloqueado
                    ? { opacity: 0.65, filter: "grayscale(35%)" }
                    : undefined
                }
              >
                {esTextoPlano ? (
                  <TextoPlanoCard
                    item={item}
                    planUsuario={planEfectivo}
                    onAbrir={(obj) => manejarAccion(obj, bloqueado)}
                  />
                ) : (
                  <VideoCard
                    video={item}
                    planUsuario={planEfectivo}
                    onAbrir={(obj) => manejarAccion(obj, bloqueado)}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
