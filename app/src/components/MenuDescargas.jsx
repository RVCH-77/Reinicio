import { useEffect, useRef, useState } from "react";
import { Download, FileText } from "lucide-react";

const BASE_API = (import.meta.env?.VITE_API_URL || "/api").replace(/\/+$/, "");

const extraerNombreEstado = (estado) => {
  if (!estado) return "";
  if (typeof estado === "string") return estado.trim();
  if (typeof estado === "object") {
    return String(
      estado.nombre ?? estado.estado ?? estado.label ?? estado.value ?? "",
    ).trim();
  }
  return String(estado).trim();
};

const normalizar = (t = "") =>
  String(t)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function obtenerUrlDescarga(origen) {
  if (!origen) return null;
  const limpio = String(origen).replace(/^https?:\/\/[^/]+/, "").trim();

  const partes = limpio.split("/uploads/");
  if (partes.length >= 2) {
    return `/api/descargas/${partes[1].replace(/^\/+/, "")}`;
  }

  if (limpio.startsWith("/api/descargas/")) {
    return limpio;
  }

  const sinBarra = limpio.replace(/^\/+/, "");
  if (sinBarra.startsWith("documento_estado/")) {
    return `/api/descargas/${sinBarra}`;
  }

  return `/api/descargas/documento_estado/${sinBarra}`;
}

export default function MenuDescargas({ estado }) {
  const [abierto, setAbierto] = useState(false);
  const [docsEstado, setDocsEstado] = useState([]);
  const ref = useRef(null);

  const nombreEstado = extraerNombreEstado(estado);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setAbierto(false);
    };
    const tecla = (e) => {
      if (e.key === "Escape") setAbierto(false);
    };
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  useEffect(() => {
    let cancelado = false;

    async function cargarDocsEstado() {
      if (!nombreEstado) {
        if (!cancelado) setDocsEstado([]);
        return;
      }
      try {
        const url = `${BASE_API}/documentos-estado?estado=${encodeURIComponent(nombreEstado)}`;
        const res = await fetch(url);
        if (!res.ok) {
          if (!cancelado) setDocsEstado([]);
          return;
        }
        const data = await res.json();
        const lista = Array.isArray(data)
          ? data
          : Array.isArray(data?.documentos)
            ? data.documentos
            : [];

        if (!cancelado) {
          setDocsEstado(lista);
        }
      } catch {
        if (!cancelado) setDocsEstado([]);
      }
    }

    cargarDocsEstado();
    return () => {
      cancelado = true;
    };
  }, [nombreEstado]);

  const estadoNorm = normalizar(nombreEstado);

  const pdfs = docsEstado
    .filter((d) => {
      const publicado =
        d.publicado === undefined ? true : Boolean(d.publicado);
      if (!publicado) return false;
      if (!estadoNorm) return false;
      return normalizar(d.estado) === estadoNorm;
    })
    .map((d) => ({
      id: `est-${d.id}`,
      titulo: d.titulo || d.nombre || d.archivo || "Documento",
      subtitulo: d.estado || nombreEstado,
      pdfUrl: d.url || d.pdfUrl || d.pdf_url || d.archivo,
    }))
    .filter((d) => d.pdfUrl);

  return (
    <div className="menu-descargas" ref={ref}>
      <button
        type="button"
        className="btn-descargas"
        aria-haspopup="menu"
        aria-expanded={abierto}
        onClick={() => setAbierto((v) => !v)}
      >
        <Download size={17} aria-hidden="true" />
        <span className="btn-descargas__texto">Descargas</span>
        {pdfs.length > 0 && (
          <span className="btn-descargas__conteo">{pdfs.length}</span>
        )}
      </button>

      {abierto && (
        <div
          className="desplegable desplegable--derecha desplegable--descargas"
          role="menu"
        >
          <div className="desplegable__info">
            <strong>Descargas</strong>
            <span>
              {nombreEstado
                ? `PDFs de ${nombreEstado}`
                : "Selecciona un estado"}
            </span>
          </div>

          {pdfs.length === 0 && (
            <p className="desplegable__vacio">
              Aún no hay archivos para descargar.
            </p>
          )}

          {pdfs.map((item) => (
            <a
              key={item.id}
              href={obtenerUrlDescarga(item.pdfUrl)}
              download
              role="menuitem"
              className="desplegable__item descarga-item"
              onClick={() => setAbierto(false)}
            >
              <FileText size={18} aria-hidden="true" />
              <span className="descarga-item__texto">
                <strong>{item.titulo}</strong>
                <small>{item.subtitulo}</small>
              </span>
              <Download size={16} aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
