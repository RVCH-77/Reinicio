import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Lock, Library } from "lucide-react";
import Miniatura from "./Miniatura";
import { VIDEOS, CATEGORIAS } from "../data/cursos";
import { moduloDesbloqueado, nombreCategoria } from "../utils/acceso";

// Biblioteca de videos destacados (Inicio, debajo de los módulos y también en la página de ventas).
// Sin módulo comprado se ve el contenido pero no se puede reproducir.
export default function VideosDestacados({
  planUsuario,
  modulosComprados = [],
  onAbrirVideo,
  onBloqueado,
}) {
  const [filtro, setFiltro] = useState("todos");
  const tira = useRef(null);

  const destacados = useMemo(() => {
    const marcados = VIDEOS.filter((v) => v.destacado);
    return (marcados.length ? marcados : VIDEOS).slice(0, 12);
  }, []);

  const modulosConVideos = CATEGORIAS.filter((c) =>
    destacados.some((v) => v.categoria === c.id),
  );
  const lista =
    filtro === "todos"
      ? destacados
      : destacados.filter((v) => v.categoria === filtro);
  const hayAcceso = CATEGORIAS.some((c) =>
    moduloDesbloqueado(c.id, modulosComprados, planUsuario),
  );

  if (!destacados.length) return null;

  const mover = (dir) => {
    const el = tira.current;
    if (el)
      el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const abrir = (v, libre) => {
    if (libre) onAbrirVideo?.(v);
    else onBloqueado?.(v);
  };

  return (
    <section
      className="destacados"
      id="videos-destacados"
      aria-label="Videos destacados"
    >
      <header className="destacados__cabecera">
        <div className="destacados__titulos">
          <Library size={22} aria-hidden="true" />
          <h2>Videos destacados</h2>
          <span className="destacados__insignia">Biblioteca exclusiva</span>
        </div>
        {!hayAcceso && (
          <p className="destacados__aviso">
            <Lock size={15} aria-hidden="true" />
            <span>
              <strong>Acceso restringido.</strong> Compra un módulo para ver los
              videos.
            </span>
          </p>
        )}
        <div className="fila__flechas">
          <button
            type="button"
            className="icono-btn"
            onClick={() => mover(-1)}
            aria-label="Anterior"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            className="icono-btn"
            onClick={() => mover(1)}
            aria-label="Siguiente"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </header>

      {modulosConVideos.length > 1 && (
        <div className="chips destacados__chips">
          <button
            type="button"
            className={"chip" + (filtro === "todos" ? " chip--activo" : "")}
            onClick={() => setFiltro("todos")}
          >
            Todos
          </button>
          {modulosConVideos.map((c) => (
            <button
              key={c.id}
              type="button"
              className={"chip" + (filtro === c.id ? " chip--activo" : "")}
              onClick={() => setFiltro(c.id)}
            >
              {c.nombre}
            </button>
          ))}
        </div>
      )}

      <div className="destacados__tira" ref={tira}>
        {lista.map((v, idx) => {
          const libre = moduloDesbloqueado(
            v.categoria,
            modulosComprados,
            planUsuario,
          );
          return (
            <button
              key={`dest-${v.id ?? "item"}-${idx}`}
              type="button"
              className={"destacado" + (libre ? "" : " destacado--bloqueado")}
              onClick={() => abrir(v, libre)}
              aria-label={
                libre ? `Reproducir ${v.titulo}` : `${v.titulo}, bloqueado`
              }
            >
              <Miniatura video={v} libre={libre} />
              <span className="destacado__modulo">
                {nombreCategoria(v.categoria)}
              </span>
              <strong className="destacado__titulo">{v.titulo}</strong>
              {v.descripcion && (
                <span className="destacado__desc">{v.descripcion}</span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
