import { useState } from "react";
import {
  Pencil,
  Trash2,
  Film,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import Interruptor from "./Interruptor";

// Un renglón de la lista (sirve tanto para videos como para contenido multiformato)
export default function FilaVideo({ video, onEditar, onPublicar, onBorrar }) {
  const [confirmando, setConfirmando] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  // Detectamos si es un elemento multiformato (texto plano / PDF / imagen)
  const esTextoPlano =
    "pdfUrl" in video || ("imagenUrl" in video && !video.duracion);

  const cambiarPublicado = async (valor) => {
    setOcupado(true);
    await onPublicar(video, valor);
    setOcupado(false);
  };

  const borrar = async () => {
    setOcupado(true);
    const ok = await onBorrar(video);
    if (!ok) {
      setOcupado(false);
      setConfirmando(false);
    }
  };

  return (
    <article
      className={
        "fila-video" + (video.publicado ? "" : " fila-video--borrador")
      }
    >
      <button
        className="fila-video__mini"
        onClick={() => onEditar(video)}
        aria-label={`Editar ${video.titulo}`}
      >
        {video.miniaturaUrl || video.imagenUrl ? (
          <img
            src={video.miniaturaUrl || video.imagenUrl}
            alt=""
            loading="lazy"
          />
        ) : esTextoPlano ? (
          <FileText size={22} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <Film size={22} strokeWidth={1.5} aria-hidden="true" />
        )}

        {/* Mostramos duración si es video, o etiqueta descriptiva si es texto plano */}
        <span className="fila-video__duracion">
          {video.duracion ? video.duracion : "Multiformato"}
        </span>
      </button>

      <div className="fila-video__info">
        <h3 className="fila-video__titulo">{video.titulo}</h3>
        <p className="fila-video__desc">{video.descripcion}</p>
        <div className="fila-video__etiquetas">
          <span className="etiqueta">{video.categoria}</span>
          <span className={`etiqueta etiqueta--plan-${video.planNivel}`}>
            {video.plan}
          </span>
          {esTextoPlano && (
            <span className="etiqueta etiqueta--secundaria">PDF / Guía</span>
          )}
          {video.subcategoria && (
            <span className="etiqueta etiqueta--secundaria">
              {video.subcategoria}
            </span>
          )}
          {video.estado && (
            <span className="etiqueta etiqueta--secundaria">
              {video.estado}
            </span>
          )}
          {video.destacado && (
            <span className="etiqueta etiqueta--secundaria">Destacado</span>
          )}
        </div>
      </div>

      <div className="fila-video__estado">
        <Interruptor
          activo={video.publicado}
          onCambiar={cambiarPublicado}
          disabled={ocupado}
          etiqueta={
            video.publicado ? "Ocultar de la app" : "Publicar en la app"
          }
        />
        <span>{video.publicado ? "Publicado" : "Borrador"}</span>
      </div>

      <div className="fila-video__acciones">
        {confirmando ? (
          <div className="confirmar">
            <span>¿Borrar?</span>
            <button
              className="btn btn--peligro btn--chico"
              onClick={borrar}
              disabled={ocupado}
            >
              Sí, borrar
            </button>
            <button
              className="btn btn--fantasma btn--chico"
              onClick={() => setConfirmando(false)}
              disabled={ocupado}
            >
              No
            </button>
          </div>
        ) : (
          <>
            <button
              className="icono-btn"
              onClick={() => onEditar(video)}
              aria-label="Editar"
              title="Editar"
            >
              <Pencil size={16} />
            </button>
            <button
              className="icono-btn icono-btn--peligro"
              onClick={() => setConfirmando(true)}
              aria-label="Borrar"
              title="Borrar"
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
    </article>
  );
}
