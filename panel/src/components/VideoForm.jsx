import { useEffect, useMemo, useRef, useState } from "react";
import {
  UploadCloud,
  Camera,
  RefreshCw,
  Loader2,
  Film,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import Modal from "./Modal";
import Select from "./Select";
import Interruptor from "./Interruptor";
import { enviarVideo } from "../services/api";
import {
  leerVideo,
  capturarFotograma,
  formatoDuracion,
  formatoPeso,
} from "../utils/video";
import { quienLoVe } from "../utils/planes";

const SUBCATEGORIAS_POR_CLAVE = {
  juridico: [
    "Aspectos legales y código penal",
    "Aspectos civiles y código civil",
    "Elegir un buen abogado",
    "Ley de igualdad hombres",
    "Proteger tus bienes y legado a tus hijos",
  ],
  cuerpo: ["Salud física", "Sexualidad"],
  mente: [
    "Salud mental",
    "Mindfulness",
    "Guerra mental",
    "Pensamiento estoico",
    "5 Paradojas Psicológicas de la Naturaleza Humana",
    "Trucos de psicología",
  ],
  finanzas: [
    "Consejos para tu economía",
    "¿Estancado en ingresos, negocios o ideas para crecer?",
  ],
  "proyecto-de-vida": [
    "Nueva pareja consideraciones",
    "Los 4 acuerdos en el amor",
    "Tus hijos",
  ],
  yo: [
    "Recuperar tu masculinidad / hombre de alto valor",
    "Aspectos importantes que no debes ignorar",
    "La importancia de los pequeños detalles",
    "Consejos / consideraciones",
    "Interacción femenina",
    "Espacio físico",
    "Hacks para evocar emociones",
    "Cuando sientas inseguridad o dudes de ti",
    "10 aspectos sobre la sexualidad femenina",
  ],
};

const normalizarClaveCategoria = (cat) => {
  if (!cat) return "";
  const raw = String(cat.slug || cat.nombre || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (raw.includes("jurid")) return "juridico";
  if (raw.includes("cuerpo")) return "cuerpo";
  if (raw.includes("mente")) return "mente";
  if (raw.includes("finanz")) return "finanzas";
  if (raw.includes("proyecto")) return "proyecto-de-vida";
  if (raw === "yo" || raw.startsWith("yo ")) return "yo";
  return raw;
};

// Formulario para subir contenido (Video o Texto Plano / PDF) nuevo o editar uno existente
export default function VideoForm({ video, opciones, onCerrar, onGuardado }) {
  const editando = !!video;
  const { planes, categorias } = opciones;

  // Detectamos de forma inicial si el registro existente es de texto plano
  const esTextoInicial = video
    ? "pdfUrl" in video || ("imagenUrl" in video && !video.duracion)
    : false;

  const [tipoContenido, setTipoContenido] = useState(
    esTextoInicial ? "texto" : "video",
  );

  const [form, setForm] = useState({
    titulo: video?.titulo ?? "",
    descripcion: video?.descripcion ?? "",
    categoriaId: String(video?.categoriaId ?? ""),
    subcategoria: video?.subcategoria ?? "",
    planId: String(video?.planId ?? planes[0]?.id ?? ""),
    publicado: video?.publicado ?? true,
  });

  // Estados para Video
  const [archivo, setArchivo] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState(video?.videoUrl ?? null);
  const [duracionSeg, setDuracionSeg] = useState(video?.duracionSeg ?? 0);
  const [miniatura, setMiniatura] = useState(null);
  const [miniaturaUrl, setMiniaturaUrl] = useState(video?.miniaturaUrl ?? null);

  // Estados para Contenido Multiformato (Imagen con frase + PDF)
  const [imagenArchivo, setImagenArchivo] = useState(null);
  const [imagenVistaPrevia, setImagenVistaPrevia] = useState(
    video?.imagenUrl ?? null,
  );
  const [pdfArchivo, setPdfArchivo] = useState(null);
  const [pdfNombre, setPdfNombre] = useState(
    video?.pdfUrl ? "Documento PDF actual" : null,
  );

  const [leyendo, setLeyendo] = useState(false);
  const [arrastrando, setArrastrando] = useState(false);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [progreso, setProgreso] = useState(null);
  const subida = useRef(null);
  const reproductor = useRef(null);
  const inputArchivo = useRef(null);
  const inputImagen = useRef(null);
  const inputPdf = useRef(null);

  const categoriaSeleccionada = useMemo(
    () => categorias.find((c) => String(c.id) === String(form.categoriaId)),
    [categorias, form.categoriaId],
  );

  const subcategoriasDisponibles = useMemo(() => {
    const clave = normalizarClaveCategoria(categoriaSeleccionada);
    return SUBCATEGORIAS_POR_CLAVE[clave] || [];
  }, [categoriaSeleccionada]);

  // Libera las URLs temporales del navegador al cerrar
  const urlsTemporales = useRef([]);
  useEffect(
    () => () => urlsTemporales.current.forEach((u) => URL.revokeObjectURL(u)),
    [],
  );
  const urlTemporal = (blob) => {
    const u = URL.createObjectURL(blob);
    urlsTemporales.current.push(u);
    return u;
  };

  const cambiar = (campo, valor) => {
    setForm((f) => {
      if (campo === "categoriaId") {
        return { ...f, categoriaId: valor, subcategoria: "" };
      }
      return { ...f, [campo]: valor };
    });
    setErrores((e) => ({
      ...e,
      [campo]: undefined,
      ...(campo === "categoriaId" ? { subcategoria: undefined } : {}),
    }));
  };

  const elegirArchivoVideo = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setErrores((e) => ({ ...e, video: "Ese archivo no es un video." }));
      return;
    }
    setErrores((e) => ({ ...e, video: undefined }));
    setLeyendo(true);
    try {
      const datos = await leerVideo(file);
      urlsTemporales.current.push(datos.url);
      setArchivo(file);
      setVistaPrevia(datos.url);
      setDuracionSeg(datos.duracionSeg);
      setMiniatura(datos.miniatura);
      setMiniaturaUrl(urlTemporal(datos.miniatura));
      setForm((f) =>
        f.titulo
          ? f
          : {
              ...f,
              titulo: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
            },
      );
    } catch (err) {
      setErrores((e) => ({ ...e, video: err.message }));
    } finally {
      setLeyendo(false);
    }
  };

  const elegirImagen = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrores((e) => ({
        ...e,
        imagen: "El archivo debe ser una imagen (PNG o JPG).",
      }));
      return;
    }
    setErrores((e) => ({ ...e, imagen: undefined, pdf: undefined }));
    const url = urlTemporal(file);
    setImagenArchivo(file);
    setImagenVistaPrevia(url);
  };

  const elegirPdf = (file) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      setErrores((e) => ({
        ...e,
        pdf: "El documento debe estar en formato PDF.",
      }));
      return;
    }
    setErrores((e) => ({ ...e, pdf: undefined, imagen: undefined }));
    setPdfArchivo(file);
    setPdfNombre(file.name);
  };

  const usarFotogramaActual = async () => {
    if (!reproductor.current) return;
    try {
      const blob = await capturarFotograma(reproductor.current);
      setMiniatura(blob);
      setMiniaturaUrl(urlTemporal(blob));
    } catch {
      setErrorGeneral("No se pudo capturar el fotograma de este video.");
    }
  };

  const validar = () => {
    const e = {};
    if (tipoContenido === "video") {
      if (!editando && !archivo) e.video = "Sube el archivo de video.";
    } else if (!editando && !imagenArchivo && !pdfArchivo) {
      e.imagen = "Sube una imagen o un documento PDF.";
      e.pdf = "Sube una imagen o un documento PDF.";
    }
    if (form.titulo.trim().length < 3)
      e.titulo = "Escribe un título de al menos 3 letras.";
    if (form.descripcion.trim().length < 10)
      e.descripcion = "Escribe una descripción de al menos 10 letras.";
    if (!form.categoriaId) e.categoriaId = "Elige una categoría.";
    if (subcategoriasDisponibles.length > 0 && !form.subcategoria) {
      e.subcategoria = "Elige una subcategoría.";
    }
    if (!form.planId) e.planId = "Elige un plan.";
    return e;
  };

  const guardar = async (ev) => {
    ev.preventDefault();
    const e = validar();
    setErrores(e);
    setErrorGeneral("");
    if (Object.keys(e).length) return;

    const datos = new FormData();
    datos.append("titulo", form.titulo.trim());
    datos.append("descripcion", form.descripcion.trim());
    datos.append("categoriaId", form.categoriaId);
    datos.append("subcategoria", form.subcategoria || "");
    datos.append("planId", form.planId);
    datos.append("publicado", form.publicado ? "1" : "0");
    datos.append("tipo", tipoContenido);

    if (tipoContenido === "video") {
      datos.append("duracionSeg", String(duracionSeg));
      if (archivo) datos.append("video", archivo);
      if (miniatura) datos.append("miniatura", miniatura, "miniatura.jpg");
    } else {
      if (imagenArchivo) datos.append("imagen", imagenArchivo);
      if (pdfArchivo) datos.append("pdf", pdfArchivo);
    }

    setProgreso(0);
    subida.current = enviarVideo({
      id: video?.id,
      formData: datos,
      onProgreso: setProgreso,
    });
    try {
      const guardado = await subida.current.promesa;
      onGuardado(guardado, editando);
    } catch (err) {
      if (!err.cancelado) {
        setErrorGeneral(err.message);
        setErrores(err.errores || {});
      }
      setProgreso(null);
    }
  };

  const subiendo = progreso !== null;
  const planElegido = planes.find((p) => String(p.id) === form.planId);

  return (
    <Modal
      titulo={editando ? "Editar contenido" : "Subir nuevo contenido"}
      onCerrar={onCerrar}
      bloqueado={subiendo}
      ancho={940}
    >
      <form className="formulario" onSubmit={guardar} noValidate>
        {/* Columna izquierda: archivos multimedia o documentos */}
        <div className="formulario__media">
          {!editando && (
            <div
              className="selector-tipo-contenido"
              style={{ marginBottom: "16px", display: "flex", gap: "10px" }}
            >
              <button
                type="button"
                className={`btn ${tipoContenido === "video" ? "btn--primario" : "btn--fantasma"}`}
                onClick={() => setTipoContenido("video")}
              >
                <Film size={16} /> Video
              </button>
              <button
                type="button"
                className={`btn ${tipoContenido === "texto" ? "btn--primario" : "btn--fantasma"}`}
                onClick={() => setTipoContenido("texto")}
              >
                <FileText size={16} /> Imagen y PDF
              </button>
            </div>
          )}

          {tipoContenido === "video" ? (
            <>
              {vistaPrevia ? (
                <div className="vista-previa">
                  <video
                    ref={reproductor}
                    src={vistaPrevia}
                    controls
                    playsInline
                    preload="metadata"
                    className="vista-previa__video"
                  />
                  <div className="vista-previa__barra">
                    <span>
                      {archivo
                        ? `${archivo.name} · ${formatoPeso(archivo.size)}`
                        : "Video actual"}{" "}
                      · {formatoDuracion(duracionSeg)}
                    </span>
                    <button
                      type="button"
                      className="btn btn--fantasma btn--chico"
                      onClick={() => inputArchivo.current?.click()}
                      disabled={subiendo || leyendo}
                    >
                      <RefreshCw size={14} /> Cambiar
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={
                    "zona-subida" +
                    (arrastrando ? " zona-subida--activa" : "") +
                    (errores.video ? " zona-subida--error" : "")
                  }
                  onDragOver={(e) => {
                    e.preventDefault();
                    setArrastrando(true);
                  }}
                  onDragLeave={() => setArrastrando(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setArrastrando(false);
                    elegirArchivoVideo(e.dataTransfer.files[0]);
                  }}
                  onClick={() => inputArchivo.current?.click()}
                  role="button"
                  tabIndex={0}
                >
                  {leyendo ? (
                    <Loader2 size={34} className="girando" />
                  ) : (
                    <UploadCloud size={36} strokeWidth={1.5} />
                  )}
                  <strong>
                    {leyendo ? "Leyendo video" : "Arrastra tu video aquí"}
                  </strong>
                  <span>o da clic para elegirlo. MP4 recomendado.</span>
                </div>
              )}
              <input
                ref={inputArchivo}
                type="file"
                accept="video/*"
                hidden
                onChange={(e) => {
                  elegirArchivoVideo(e.target.files[0]);
                  e.target.value = "";
                }}
              />
              {errores.video && (
                <p className="campo__mensaje">{errores.video}</p>
              )}

              <div className="miniatura-elegida">
                <div className="miniatura-elegida__img">
                  {miniaturaUrl ? (
                    <img src={miniaturaUrl} alt="Miniatura del video" />
                  ) : (
                    <Film size={20} strokeWidth={1.5} />
                  )}
                </div>
                <div className="miniatura-elegida__texto">
                  <strong>Miniatura</strong>
                  <span>
                    Se toma sola del video. Pausa en otro momento para
                    cambiarla.
                  </span>
                  <button
                    type="button"
                    className="btn btn--fantasma btn--chico"
                    onClick={usarFotogramaActual}
                    disabled={!vistaPrevia || subiendo}
                  >
                    <Camera size={14} /> Usar fotograma actual
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Campos para Imagen con frase y PDF */
            <div
              className="multiformato-subida"
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              {/* Carga de Imagen */}
              <div>
                <span className="campo__etiqueta">
                  Imagen con frase (Visual principal)
                </span>
                {imagenVistaPrevia ? (
                  <div className="vista-previa" style={{ marginTop: "8px" }}>
                    <img
                      src={imagenVistaPrevia}
                      alt="Vista previa"
                      style={{
                        width: "100%",
                        borderRadius: "8px",
                        maxHeight: "180px",
                        objectFit: "cover",
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn--fantasma btn--chico"
                      onClick={() => inputImagen.current?.click()}
                      style={{ marginTop: "8px" }}
                    >
                      <RefreshCw size={14} /> Cambiar imagen
                    </button>
                  </div>
                ) : (
                  <div
                    className={
                      "zona-subida" +
                      (errores.imagen ? " zona-subida--error" : "")
                    }
                    onClick={() => inputImagen.current?.click()}
                    role="button"
                    tabIndex={0}
                    style={{
                      padding: "20px",
                      textAlign: "center",
                      border: "2px dashed var(--borde)",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                  >
                    <ImageIcon size={32} strokeWidth={1.5} />
                    <strong>Sube la imagen con frase</strong>
                    <span>PNG o JPG de alta calidad.</span>
                  </div>
                )}
                <input
                  ref={inputImagen}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    elegirImagen(e.target.files[0]);
                    e.target.value = "";
                  }}
                />
                {errores.imagen && (
                  <p className="campo__mensaje">{errores.imagen}</p>
                )}
              </div>

              {/* Carga de PDF */}
              <div>
                <span className="campo__etiqueta">
                  Documento PDF (Opcional si subes imagen)
                </span>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginTop: "8px",
                    padding: "10px",
                    background: "var(--fondo-secundario, #1e1e1e)",
                    borderRadius: "8px",
                  }}
                >
                  <FileText size={24} />
                  <span
                    style={{
                      flex: 1,
                      fontSize: "0.9rem",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {pdfNombre || "Ningún PDF seleccionado"}
                  </span>
                  <button
                    type="button"
                    className="btn btn--fantasma btn--chico"
                    onClick={() => inputPdf.current?.click()}
                  >
                    Elegir PDF
                  </button>
                </div>
                <input
                  ref={inputPdf}
                  type="file"
                  accept="application/pdf"
                  hidden
                  onChange={(e) => {
                    elegirPdf(e.target.files[0]);
                    e.target.value = "";
                  }}
                />
                {errores.pdf && <p className="campo__mensaje">{errores.pdf}</p>}
              </div>
            </div>
          )}
        </div>

        {/* Columna derecha: datos comunes */}
        <div className="formulario__datos">
          <Campo etiqueta="Título" error={errores.titulo}>
            <input
              value={form.titulo}
              onChange={(e) => cambiar("titulo", e.target.value)}
              maxLength={150}
              disabled={subiendo}
            />
          </Campo>

          <Campo etiqueta="Descripción" error={errores.descripcion}>
            <textarea
              rows={4}
              value={form.descripcion}
              onChange={(e) => cambiar("descripcion", e.target.value)}
              disabled={subiendo}
            />
          </Campo>

          <Campo etiqueta="Categoría" error={errores.categoriaId}>
            <Select
              value={form.categoriaId}
              onChange={(v) => cambiar("categoriaId", v)}
              disabled={subiendo}
            >
              <option value="">Elige una categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </Select>
          </Campo>

          <Campo etiqueta="Subcategoría" error={errores.subcategoria}>
            <Select
              value={form.subcategoria}
              onChange={(v) => cambiar("subcategoria", v)}
              disabled={
                subiendo ||
                !form.categoriaId ||
                subcategoriasDisponibles.length === 0
              }
            >
              <option value="">
                {!form.categoriaId
                  ? "Primero elige una categoría"
                  : subcategoriasDisponibles.length === 0
                    ? "Sin subcategorías para esta categoría"
                    : "Elige una subcategoría"}
              </option>
              {subcategoriasDisponibles.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </Select>
          </Campo>

          <div className="campo">
            <span className="campo__etiqueta">Plan</span>
            <div className="selector-plan" role="radiogroup" aria-label="Plan">
              {planes.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={form.planId === String(p.id)}
                  className={
                    "selector-plan__opcion" +
                    (form.planId === String(p.id)
                      ? " selector-plan__opcion--activa"
                      : "")
                  }
                  onClick={() => cambiar("planId", String(p.id))}
                  disabled={subiendo}
                >
                  {p.nombre.replace(/^Plan\s+/i, "")}
                </button>
              ))}
            </div>
            <span className="campo__ayuda">
              {quienLoVe(planElegido, planes)}
            </span>
            {errores.planId && (
              <span className="campo__mensaje">{errores.planId}</span>
            )}
          </div>

          <div className="publicar">
            <div>
              <strong>Publicar en la app</strong>
              <span>
                {form.publicado
                  ? "Aparece en Reinicio al guardar."
                  : "Se guarda como borrador."}
              </span>
            </div>
            <Interruptor
              activo={form.publicado}
              onCambiar={(v) => cambiar("publicado", v)}
              etiqueta="Publicar en la app"
              disabled={subiendo}
            />
          </div>

          {errorGeneral && (
            <p className="aviso-error" role="alert">
              {errorGeneral}
            </p>
          )}

          {subiendo ? (
            <div className="subida">
              <div className="subida__texto">
                <span>
                  {progreso < 100 ? `Subiendo ${progreso}%` : "Guardando"}
                </span>
                {progreso < 100 && (
                  <button
                    type="button"
                    className="btn btn--fantasma btn--chico"
                    onClick={() => subida.current?.cancelar()}
                  >
                    Cancelar
                  </button>
                )}
              </div>
              <div className="subida__barra">
                <span style={{ width: `${progreso}%` }} />
              </div>
            </div>
          ) : (
            <div className="formulario__botones">
              <button
                type="button"
                className="btn btn--fantasma"
                onClick={onCerrar}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn--primario"
                disabled={leyendo}
              >
                {editando ? "Guardar cambios" : "Subir contenido"}
              </button>
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}

function Campo({ etiqueta, error, children }) {
  return (
    <label className={"campo" + (error ? " campo--error" : "")}>
      <span className="campo__etiqueta">{etiqueta}</span>
      {children}
      {error && <span className="campo__mensaje">{error}</span>}
    </label>
  );
}
