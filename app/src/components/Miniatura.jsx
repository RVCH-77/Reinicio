import { useState, useEffect } from "react";
import { Play, Lock, FileText } from "lucide-react";
import IconoCategoria from "./IconoCategoria";

function resolverRuta(valor, carpeta) {
  if (!valor || typeof valor !== "string") return "";
  const limpio = valor.trim();
  if (!limpio) return "";
  if (
    limpio.startsWith("http://") ||
    limpio.startsWith("https://") ||
    limpio.startsWith("/")
  ) {
    return limpio;
  }
  return `${carpeta}/${limpio.replace(/^(\.\/)+/, "")}`;
}

export default function Miniatura({ video, libre }) {
  const esTextoPlano =
    "imagenUrl" in video ||
    "imagen_url" in video ||
    "pdfUrl" in video ||
    "pdf_url" in video ||
    ("videoUrl" in video && !video.duracionSeg);

  const srcInicial =
    resolverRuta(
      video.miniaturaUrl ?? video.miniatura_url ?? video.portada ?? video.thumb,
      "/uploads/miniaturas",
    ) ||
    resolverRuta(video.miniatura, "/uploads/miniaturas") ||
    resolverRuta(
      video.imagenUrl ?? video.imagen_url,
      "/uploads/documentacion",
    ) ||
    resolverRuta(video.imagen, "/uploads/documentacion");

  const [errorCarga, setErrorCarga] = useState(false);

  useEffect(() => {
    setErrorCarga(false);
  }, [srcInicial]);

  const mostrarImagen = Boolean(srcInicial) && !errorCarga;

  return (
    <div
      className="miniatura"
      style={{
        position: "relative",
        overflow: "hidden",
        background:
          "linear-gradient(145deg, rgba(24, 28, 26, 0.96), rgba(10, 12, 11, 0.98))",
      }}
    >
      {mostrarImagen ? (
        <img
          className="miniatura__img"
          src={srcInicial}
          alt={video.titulo || ""}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
          onError={() => setErrorCarga(true)}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.45rem",
            padding: "0.75rem",
            color: "rgba(255, 255, 255, 0.72)",
            textAlign: "center",
          }}
        >
          <IconoCategoria
            categoria={video.categoria}
            className="miniatura__fondo"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          {video.titulo && (
            <span
              style={{
                fontSize: "0.72rem",
                lineHeight: 1.25,
                maxWidth: "90%",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                opacity: 0.85,
              }}
            >
              {video.titulo}
            </span>
          )}
        </div>
      )}

      <span
        className={
          "miniatura__boton" + (libre ? "" : " miniatura__boton--bloqueado")
        }
      >
        {libre ? (
          esTextoPlano ? (
            <FileText size={20} />
          ) : (
            <Play size={22} fill="currentColor" />
          )
        ) : (
          <Lock size={20} />
        )}
      </span>

      {!esTextoPlano && video.duracion && (
        <span className="miniatura__duracion">{video.duracion}</span>
      )}
    </div>
  );
}
