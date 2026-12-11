import { Sparkles } from "lucide-react";
import VideoCard from "../components/VideoCard";
import TextoPlanoCard from "../components/TextoPlanoCard";
import { VIDEOS, TEXTO_PLANO } from "../data/cursos";

const normalizar = (t = "") =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function renderTarjeta(item, planUsuario, onAbrirVideo, prefijo) {
  const esTextoPlano = "imagenUrl" in item || "pdfUrl" in item;
  return esTextoPlano ? (
    <TextoPlanoCard
      key={`${prefijo}-tp-${item.id}`}
      item={item}
      planUsuario={planUsuario}
      onAbrir={onAbrirVideo}
    />
  ) : (
    <VideoCard
      key={`${prefijo}-vid-${item.id}`}
      video={item}
      planUsuario={planUsuario}
      onAbrir={onAbrirVideo}
    />
  );
}

export default function Nuevo({ planUsuario, onAbrirVideo, pastilla = "" }) {
  const todoContenido = [...VIDEOS, ...TEXTO_PLANO];
  const nuevos = todoContenido.filter((item) => item.nuevo);

  const masVistos = [...todoContenido]
    .sort(
      (a, b) =>
        (b.vistas ?? b.reproducciones ?? b.id ?? 0) -
        (a.vistas ?? a.reproducciones ?? a.id ?? 0),
    )
    .slice(0, 6);

  const masVueltosAVer = [...todoContenido]
    .sort((a, b) => {
      const scoreB = b.repeticiones ?? b.vueltoAVer ?? ((b.id ?? 0) * 7) % 19;
      const scoreA = a.repeticiones ?? a.vueltoAVer ?? ((a.id ?? 0) * 7) % 19;
      return scoreB - scoreA;
    })
    .slice(0, 6);

  let motivoPerfil = "";
  try {
    const perfil = JSON.parse(
      localStorage.getItem("reinicio_perfil") || "null",
    );
    motivoPerfil = perfil?.motivo || "";
  } catch {
    motivoPerfil = "";
  }

  const pistaContexto =
    motivoPerfil ||
    (pastilla === "roja"
      ? "cambio vida propósito decisión"
      : pastilla === "azul"
        ? "recuperar calma sanar paz"
        : "");

  const palabrasClave = normalizar(pistaContexto)
    .split(/\s+/)
    .filter((p) => p.length > 3);

  const coincidencias =
    palabrasClave.length > 0
      ? todoContenido.filter((item) =>
          palabrasClave.some((p) =>
            normalizar(
              `${item.titulo ?? ""} ${item.descripcion ?? ""} ${item.categoria ?? ""}`,
            ).includes(p),
          ),
        )
      : [];

  const recomendadosPerfil = (
    coincidencias.length >= 3
      ? coincidencias
      : [
          ...coincidencias,
          ...todoContenido.filter((x) => !coincidencias.includes(x)),
        ]
  ).slice(0, 6);

  if (!todoContenido.length) {
    return (
      <section className="vacio">
        <Sparkles size={44} strokeWidth={1.5} />
        <h2>No hay contenido nuevo por ahora</h2>
        <p>Los elementos recién publicados aparecen aquí.</p>
      </section>
    );
  }

  const etiquetaPerfil = motivoPerfil
    ? ` (${motivoPerfil})`
    : pastilla === "roja"
      ? " (Pastilla roja · Cambio)"
      : pastilla === "azul"
        ? " (Pastilla azul · Recuperación)"
        : "";

  return (
    <section aria-label="Nuevo contenido">
      <div className="encabezado-seccion" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
          Lo más nuevo ({nuevos.length})
        </h2>
      </div>

      {nuevos.length > 0 ? (
        <div className="resultados" style={{ marginBottom: "2.25rem" }}>
          {nuevos.map((item) =>
            renderTarjeta(item, planUsuario, onAbrirVideo, "nuevo"),
          )}
        </div>
      ) : (
        <p style={{ opacity: 0.75, marginBottom: "2rem" }}>
          Los elementos recién publicados aparecen aquí.
        </p>
      )}

      <div style={{ marginBottom: "2.25rem" }}>
        <h3
          style={{
            fontSize: "1.2rem",
            fontWeight: 700,
            marginBottom: "0.85rem",
          }}
        >
          Lo más visto
        </h3>
        <div className="resultados">
          {masVistos.map((item) =>
            renderTarjeta(item, planUsuario, onAbrirVideo, "visto"),
          )}
        </div>
      </div>

      <div style={{ marginBottom: "2.25rem" }}>
        <h3
          style={{
            fontSize: "1.2rem",
            fontWeight: 700,
            marginBottom: "0.85rem",
          }}
        >
          Lo más vuelto a ver
        </h3>
        <div className="resultados">
          {masVueltosAVer.map((item) =>
            renderTarjeta(item, planUsuario, onAbrirVideo, "repetido"),
          )}
        </div>
      </div>

      <div>
        <h3
          style={{
            fontSize: "1.2rem",
            fontWeight: 700,
            marginBottom: "0.85rem",
          }}
        >
          Recomendado en base a tu perfil{etiquetaPerfil}
        </h3>
        <div className="resultados">
          {recomendadosPerfil.map((item) =>
            renderTarjeta(item, planUsuario, onAbrirVideo, "perfil"),
          )}
        </div>
      </div>
    </section>
  );
}
