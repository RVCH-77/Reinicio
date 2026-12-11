import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  WifiOff,
  X,
} from "lucide-react";
import { ESTADOS } from "../utils/estados";
import { api, enviarDocumentoEstado } from "../services/api";

const tituloDesdeArchivo = (archivo, estado) => {
  if (archivo?.name) {
    const limpio = archivo.name
      .replace(/\.pdf$/i, "")
      .replace(/[_-]+/g, " ")
      .trim();
    if (limpio) return limpio;
  }
  return `Documento - ${estado}`;
};

export default function DocumentoEstado({ avisar }) {
  const [documentos, setDocumentos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [estadoSel, setEstadoSel] = useState(ESTADOS[0] || "");
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroPublicacion, setFiltroPublicacion] = useState("todos");
  const [archivosPdf, setArchivosPdf] = useState([]);
  const [publicado, setPublicado] = useState(true);

  const [subiendo, setSubiendo] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [errorForm, setErrorForm] = useState("");

  const cargarDocumentos = useCallback(async () => {
    setCargando(true);
    setErrorCarga(false);
    try {
      const lista = await api("/admin/documentos-estado");
      setDocumentos(Array.isArray(lista) ? lista : []);
    } catch {
      setErrorCarga(true);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDocumentos();
  }, [cargarDocumentos]);

  const cerrarModal = () => {
    if (subiendo) return;
    setMostrarFormulario(false);
    setErrorForm("");
  };

  const totalPublicados = documentos.filter((d) => Boolean(d.publicado)).length;
  const totalOcultos = documentos.length - totalPublicados;
  const estadosCubiertos = new Set(
    documentos.map((d) => d.estado).filter(Boolean),
  ).size;

  const documentosFiltrados = documentos.filter((d) => {
    if (filtroEstado && d.estado !== filtroEstado) return false;
    if (filtroPublicacion === "publicados" && !d.publicado) return false;
    if (filtroPublicacion === "ocultos" && d.publicado) return false;
    if (busqueda.trim()) {
      const q = busqueda.trim().toLowerCase();
      const matchTitulo = (d.titulo || "").toLowerCase().includes(q);
      const matchEstado = (d.estado || "").toLowerCase().includes(q);
      const matchArchivo = (d.archivo || "").toLowerCase().includes(q);
      if (!matchTitulo && !matchEstado && !matchArchivo) return false;
    }
    return true;
  });

  const alCambiarArchivos = (e) => {
    const seleccionados = Array.from(e.target.files || []);
    setErrorForm("");
    if (!seleccionados.length) {
      setArchivosPdf([]);
      return;
    }
    const invalidos = seleccionados.filter(
      (file) =>
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf"),
    );
    if (invalidos.length > 0) {
      setErrorForm("Solo se permiten archivos PDF.");
      e.target.value = "";
      setArchivosPdf([]);
      return;
    }
    setArchivosPdf(seleccionados);
  };

  const guardar = async (e) => {
    e.preventDefault();
    setErrorForm("");

    if (!estadoSel) {
      setErrorForm("Elige un estado.");
      return;
    }
    if (!archivosPdf.length) {
      setErrorForm(
        "Selecciona uno o más archivos PDF (por ejemplo, Código Civil y Código Penal).",
      );
      return;
    }

    setSubiendo(true);
    setProgreso(0);

    try {
      const guardados = [];
      const total = archivosPdf.length;

      for (let i = 0; i < total; i++) {
        const archivo = archivosPdf[i];
        const tituloFinal = tituloDesdeArchivo(archivo, estadoSel);

        const formData = new FormData();
        formData.append("estado", estadoSel);
        formData.append("titulo", tituloFinal);
        formData.append("publicado", publicado ? "1" : "0");
        formData.append("documento_estado", archivo);

        const { promesa } = enviarDocumentoEstado({
          formData,
          onProgreso: (pct) => {
            const avanceGlobal = Math.round(((i + pct / 100) / total) * 100);
            setProgreso(avanceGlobal);
          },
        });

        const guardado = await promesa;
        guardados.push(guardado);
      }

      setDocumentos((prev) => {
        const porId = new Map();
        for (const item of prev) {
          if (item?.id != null) porId.set(item.id, item);
        }
        for (const item of guardados) {
          if (item?.id != null) porId.set(item.id, item);
        }
        const sinIdPrev = prev.filter((item) => item?.id == null);
        const sinIdNuevos = guardados.filter((item) => item?.id == null);
        return [...porId.values(), ...sinIdPrev, ...sinIdNuevos].sort((a, b) =>
          a.estado.localeCompare(b.estado, "es"),
        );
      });

      setArchivosPdf([]);
      setProgreso(0);
      setMostrarFormulario(false);
      const inputFile = document.getElementById("pdf-estado");
      if (inputFile) inputFile.value = "";

      avisar?.(
        total > 1
          ? `Se guardaron ${total} PDFs para ${estadoSel}`
          : `Documento guardado para ${estadoSel}`,
      );
    } catch (err) {
      setErrorForm(err.message || "No se pudo subir el PDF.");
      avisar?.(err.message || "Error al subir PDF", "error");
    } finally {
      setSubiendo(false);
    }
  };

  const eliminar = async (doc) => {
    try {
      await api(`/admin/documentos-estado/${doc.id}`, { method: "DELETE" });
      setDocumentos((prev) => prev.filter((item) => item.id !== doc.id));
      avisar?.(`Se eliminó "${doc.titulo}" de ${doc.estado}`);
    } catch (err) {
      avisar?.(err.message || "No se pudo eliminar", "error");
    }
  };

  if (cargando) {
    return (
      <div className="estado-pagina">
        <Loader2 size={28} className="girando" /> Cargando documentos por
        estado...
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div className="estado-pagina">
        <WifiOff size={28} strokeWidth={1.6} />
        <p>No se pudieron cargar los documentos por estado.</p>
        <button
          type="button"
          className="btn btn--primario"
          onClick={cargarDocumentos}
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <section className="panel-seccion">
      <div className="encabezado">
        <div>
          <h1 className="encabezado__titulo">Documentos por estado</h1>
          <p className="encabezado__sub">
            Administra los PDFs (como Código Civil y Código Penal) que aparecen
            por estado en la app.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primario"
          onClick={() => {
            setErrorForm("");
            setMostrarFormulario(true);
          }}
        >
          <Plus size={17} aria-hidden="true" />
          <span>Subir documento</span>
        </button>
      </div>

      <div className="metricas-grid">
        <div className="metrica-card">
          <span className="metrica-card__valor">{documentos.length}</span>
          <span className="metrica-card__etiqueta">Total documentos</span>
        </div>
        <div className="metrica-card">
          <span className="metrica-card__valor is-verde">
            {totalPublicados}
          </span>
          <span className="metrica-card__etiqueta">Publicados</span>
        </div>
        <div className="metrica-card">
          <span className="metrica-card__valor">{totalOcultos}</span>
          <span className="metrica-card__etiqueta">Ocultos</span>
        </div>
        <div className="metrica-card">
          <span className="metrica-card__valor">{estadosCubiertos}</span>
          <span className="metrica-card__etiqueta">Estados con PDF</span>
        </div>
      </div>

      <div className="barra-filtros-docs">
        <div className="barra-filtros-docs__buscar">
          <Search size={16} aria-hidden="true" />
          <input
            type="text"
            placeholder="Buscar por estado, código o archivo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <select
          className="filtro-estado-select"
          aria-label="Filtrar por estado"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((est) => (
            <option key={est} value={est}>
              {est}
            </option>
          ))}
        </select>

        <select
          className="filtro-estado-select"
          aria-label="Filtrar por estado de publicación"
          value={filtroPublicacion}
          onChange={(e) => setFiltroPublicacion(e.target.value)}
        >
          <option value="todos">Todos</option>
          <option value="publicados">Publicados</option>
          <option value="ocultos">Ocultos</option>
        </select>
      </div>

      {mostrarFormulario && (
        <div
          className="modal-doc-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-doc-estado"
          onClick={cerrarModal}
        >
          <form
            className="tarjeta-form"
            onSubmit={guardar}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tarjeta-form__cabecera">
              <h2 id="titulo-modal-doc-estado">Subir documento por estado</h2>
              <button
                type="button"
                className="modal-doc__cerrar"
                onClick={cerrarModal}
                disabled={subiendo}
                aria-label="Cerrar ventana"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="campo">
              <label htmlFor="estado-doc">Estado de la República</label>
              <select
                id="estado-doc"
                value={estadoSel}
                onChange={(e) => {
                  setEstadoSel(e.target.value);
                  setErrorForm("");
                }}
                disabled={subiendo}
              >
                {ESTADOS.map((est) => (
                  <option key={est} value={est}>
                    {est}
                  </option>
                ))}
              </select>
            </div>

            <div className="campo">
              <label htmlFor="pdf-estado">
                Archivos PDF (selecciona uno o varios, ej. Civil y Penal)
              </label>
              <input
                id="pdf-estado"
                type="file"
                accept="application/pdf,.pdf"
                multiple
                onChange={alCambiarArchivos}
                disabled={subiendo}
              />
              {archivosPdf.length > 0 && (
                <div className="archivos-seleccionados">
                  {archivosPdf.map((file) => (
                    <span
                      key={`${file.name}-${file.size}`}
                      className="chip-archivo"
                    >
                      {file.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="publicar">
              <div>
                <strong>Publicar en la app</strong>
                <span>
                  {publicado
                    ? "Aparece disponible en Descargas para el estado elegido."
                    : "Se guarda oculto en la app."}
                </span>
              </div>
              <label className="check-inline">
                <input
                  type="checkbox"
                  checked={publicado}
                  onChange={(e) => setPublicado(e.target.checked)}
                  disabled={subiendo}
                />
                <span>{publicado ? "Publicado" : "Oculto"}</span>
              </label>
            </div>

            {errorForm && <p className="mensaje-error">{errorForm}</p>}

            {subiendo && (
              <div className="progreso-subida">
                <div className="progreso-subida__texto">
                  <span>Subiendo PDFs...</span>
                  <span>{progreso}%</span>
                </div>
                <div className="progreso-subida__barra">
                  <span style={{ width: `${progreso}%` }} />
                </div>
              </div>
            )}

            <div className="tarjeta-form__acciones">
              <button
                type="button"
                className="btn btn--secundario"
                onClick={cerrarModal}
                disabled={subiendo}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn--primario"
                disabled={subiendo}
              >
                <Upload size={17} aria-hidden="true" />
                {subiendo
                  ? `Subiendo... ${progreso}%`
                  : archivosPdf.length > 1
                    ? `Subir ${archivosPdf.length} PDFs del estado`
                    : "Subir documento del estado"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="lista-estados-docs">
        <h2>Documentos cargados ({documentosFiltrados.length})</h2>

        {documentosFiltrados.length === 0 ? (
          <p className="desplegable__vacio">
            {filtroEstado || busqueda || filtroPublicacion !== "todos"
              ? "No hay PDFs que coincidan con el filtro actual."
              : "Aún no has subido PDFs por estado."}
          </p>
        ) : (
          <div className="lista">
            {documentosFiltrados.map((doc) => (
              <div
                key={doc.id ?? `${doc.estado}-${doc.archivo}`}
                className="fila-doc-estado"
              >
                <div className="fila-doc-estado__icono">
                  <FileText size={18} aria-hidden="true" />
                </div>
                <div className="fila-doc-estado__info">
                  <div className="fila-doc-estado__encabezado">
                    <strong className="fila-doc-estado__estado">
                      {doc.estado}
                    </strong>
                    <span
                      className={`fila-doc-estado__badge ${
                        doc.publicado ? "is-publicado" : "is-oculto"
                      }`}
                    >
                      {doc.publicado ? "Publicado" : "Oculto"}
                    </span>
                  </div>
                  <span className="fila-doc-estado__titulo">{doc.titulo}</span>
                  {doc.archivo && (
                    <small className="fila-doc-estado__archivo">
                      {doc.archivo}
                    </small>
                  )}
                </div>
                <button
                  type="button"
                  className="icono-btn icono-btn--peligro"
                  onClick={() => eliminar(doc)}
                  aria-label={`Eliminar documento ${doc.titulo} de ${doc.estado}`}
                  title="Eliminar documento"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
