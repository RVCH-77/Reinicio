import { SearchX } from "lucide-react";
import VideoCard from "../components/VideoCard";
import TextoPlanoCard from "../components/TextoPlanoCard";
import { VIDEOS, TEXTO_PLANO } from "../data/cursos";
import { nombreCategoria } from "../utils/acceso";

const normalizar = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function Resultados({
  busqueda,
  planUsuario,
  onAbrirVideo,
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

          return esTextoPlano ? (
            <TextoPlanoCard
              key={`tp-${item.id}`}
              item={item}
              planUsuario={planUsuario}
              onAbrir={onAbrirVideo}
            />
          ) : (
            <VideoCard
              key={`vid-${item.id}`}
              video={item}
              planUsuario={planUsuario}
              onAbrir={onAbrirVideo}
            />
          );
        })}
      </div>
    </section>
  );
}
