import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Film,
  Loader2,
  WifiOff,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import FilaVideo from "../components/FilaVideo";
import TextoPlanoForm from "../components/TextoPlanoForm";
import Select from "../components/Select";
import { api } from "../services/api";

const normalizar = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function TextoPlano({ avisar }) {
  const [contenidos, setContenidos] = useState([]);
  const [opciones, setOpciones] = useState({ planes: [], categorias: [] });
  const [estado, setEstado] = useState("cargando"); // cargando | listo | error
  const [form, setForm] = useState(null); // null | { contenido }
  const [filtros, setFiltros] = useState({
    texto: "",
    categoria: "",
    plan: "",
    tipo: "",
    estado: "",
  });

  const cargar = useCallback(async () => {
    setEstado("cargando");
    try {
      // Apuntamos al nuevo endpoint de la tabla texto_plano
      const [ops, lista] = await Promise.all([
        api("/admin/opciones"),
        api("/admin/texto-plano"),
      ]);
      setOpciones(ops);
      setContenidos(lista);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const visibles = useMemo(() => {
    const q = normalizar(filtros.texto.trim());
    return contenidos.filter(
      (c) =>
        (!q || normalizar(`${c.titulo} ${c.descripcion}`).includes(q)) &&
        (!filtros.categoria || String(c.categoriaId) === filtros.categoria) &&
        (!filtros.plan || String(c.planId) === filtros.plan) &&
        (!filtros.tipo || c.tipo === filtros.tipo) &&
        (!filtros.estado || (filtros.estado === "publicado") === c.publicado),
    );
  }, [contenidos, filtros]);

  const totales = useMemo(() => {
    const publicados = contenidos.filter((c) => c.publicado).length;
    const videosCount = contenidos.filter((c) => c.tipo === "video").length;
    const multiformatoCount = contenidos.filter(
      (c) => c.tipo === "imagen" || c.tipo === "pdf",
    ).length;
    return {
      total: contenidos.length,
      publicados,
      videos: videosCount,
      multiformato: multiformatoCount,
    };
  }, [contenidos]);

  const alGuardar = (contenido, editado) => {
    setContenidos((lista) =>
      editado
        ? lista.map((c) => (c.id === contenido.id ? contenido : c))
        : [contenido, ...lista],
    );
    setForm(null);
    avisar(
      editado
        ? "Cambios guardados"
        : contenido.publicado
          ? "Contenido publicado en la app"
          : "Contenido guardado como borrador",
    );
  };

  const publicar = async (contenido, publicado) => {
    try {
      const actualizado = await api(
        `/admin/texto-plano/${contenido.id}/publicado`,
        { method: "PATCH", body: { publicado } },
      );
      setContenidos((lista) =>
        lista.map((c) => (c.id === contenido.id ? actualizado : c)),
      );
      avisar(publicado ? "Ya aparece en la app" : "Se ocultó de la app");
    } catch (err) {
      avisar(err.message, "error");
    }
  };

  const borrar = async (contenido) => {
    try {
      await api(`/admin/texto-plano/${contenido.id}`, { method: "DELETE" });
      setContenidos((lista) => lista.filter((c) => c.id !== contenido.id));
      avisar("Contenido borrado");
      return true;
    } catch (err) {
      avisar(err.message, "error");
      return false;
    }
  };

  const cambiarFiltro = (campo, valor) =>
    setFiltros((f) => ({ ...f, [campo]: valor }));
  const hayFiltros = Object.values(filtros).some(Boolean);
  const cerrarForm = useCallback(() => setForm(null), []);

  if (estado === "cargando") {
    return (
      <div className="estado-pagina">
        <Loader2 size={30} className="girando" /> Cargando contenidos...
      </div>
    );
  }
  if (estado === "error") {
    return (
      <div className="estado-pagina">
        <WifiOff size={30} strokeWidth={1.6} />
        <p>No se pudo conectar con la API. Revisa que esté encendida.</p>
        <button className="btn btn--primario" onClick={cargar}>
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="encabezado">
        <div>
          <h1 className="encabezado__titulo">Texto Plano y Secuencia</h1>
          <p className="encabezado__sub">
            Gestiona videos, imágenes con frases y PDFs en orden secuencial.
          </p>
        </div>
        <button
          className="btn btn--primario"
          onClick={() => setForm({ contenido: null })}
        >
          <Plus size={18} strokeWidth={2.4} /> Añadir contenido
        </button>
      </div>

      <div className="resumen">
        <Dato valor={totales.videos} texto="Vídeos" />
        <Dato valor={totales.publicados} texto="Publicados" acento />
        <Dato valor={totales.total} texto="Total Elementos" />
        <Dato valor={totales.multiformato} texto="Imágenes / PDFs" />
      </div>

      {contenidos.length > 0 && (
        <div className="filtros">
          <label className="buscador">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar contenido"
              value={filtros.texto}
              onChange={(e) => cambiarFiltro("texto", e.target.value)}
              aria-label="Buscar contenido"
            />
          </label>
          <Select
            value={filtros.categoria}
            onChange={(v) => cambiarFiltro("categoria", v)}
            aria-label="Filtrar por categoría"
          >
            <option value="">Todas las categorías</option>
            {opciones.categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </Select>
          <Select
            value={filtros.plan}
            onChange={(v) => cambiarFiltro("plan", v)}
            aria-label="Filtrar por plan"
          >
            <option value="">Todos los planes</option>
            {opciones.planes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </Select>
          <Select
            value={filtros.tipo}
            onChange={(v) => cambiarFiltro("tipo", v)}
            aria-label="Filtrar por tipo"
          >
            <option value="">Todos los formatos</option>
            <option value="video">Vídeo</option>
            <option value="imagen">Imagen con frase</option>
            <option value="pdf">Documento PDF</option>
          </Select>
        </div>
      )}

      {contenidos.length === 0 ? (
        <div className="vacio">
          <Film size={44} strokeWidth={1.4} />
          <h2>Aún no hay contenidos</h2>
          <p>Sube el primero y elige si es vídeo, imagen o PDF.</p>
          <button
            className="btn btn--primario"
            onClick={() => setForm({ contenido: null })}
          >
            <Plus size={18} strokeWidth={2.4} /> Añadir contenido
          </button>
        </div>
      ) : visibles.length === 0 ? (
        <div className="vacio">
          <Search size={40} strokeWidth={1.4} />
          <h2>Ningún contenido coincide</h2>
          {hayFiltros && (
            <button
              className="btn btn--fantasma"
              onClick={() =>
                setFiltros({
                  texto: "",
                  categoria: "",
                  plan: "",
                  tipo: "",
                  estado: "",
                })
              }
            >
              Quitar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="lista">
          {visibles.map((v) => (
            <FilaVideo
              key={v.id}
              video={v}
              onEditar={(contenido) => setForm({ contenido })}
              onPublicar={publicar}
              onBorrar={borrar}
            />
          ))}
        </div>
      )}

      {/* Pasamos form.contenido al componente del formulario */}
      {form && (
        <TextoPlanoForm
          video={form.contenido}
          opciones={opciones}
          onCerrar={cerrarForm}
          onGuardado={alGuardar}
        />
      )}
    </>
  );
}

function Dato({ valor, texto, acento = false }) {
  return (
    <div className={"dato" + (acento ? " dato--acento" : "")}>
      <strong>{valor}</strong>
      <span>{texto}</span>
    </div>
  );
}
