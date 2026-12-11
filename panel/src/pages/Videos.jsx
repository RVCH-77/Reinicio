import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Film, Loader2, WifiOff } from "lucide-react";
import FilaVideo from "../components/FilaVideo";
import VideoForm from "../components/VideoForm";
import Select from "../components/Select";
import { api } from "../services/api";

const normalizar = (t) =>
  String(t ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const obtenerCategoriaId = (item) =>
  item?.categoriaId ?? item?.categoria_id ?? item?.categoria ?? "";

const obtenerPlanId = (item) =>
  item?.planId ?? item?.plan_id ?? item?.plan ?? "";

const estaPublicado = (item) => {
  if (typeof item?.publicado === "boolean") return item.publicado;
  if (typeof item?.publicado === "number") return item.publicado === 1;
  if (typeof item?.publicado === "string") {
    const v = item.publicado.trim().toLowerCase();
    return v === "true" || v === "1" || v === "publicado";
  }
  return Boolean(item?.publicado);
};

const esTextoPlano = (item) =>
  item?.__tipo === "texto-plano" || "imagenUrl" in item || "pdfUrl" in item;

const claveUnica = (item, idx) =>
  `${esTextoPlano(item) ? "tp" : "vid"}-${item?.id ?? "sin-id"}-${idx}`;

const mismoElemento = (a, b) =>
  a?.id === b?.id && esTextoPlano(a) === esTextoPlano(b);

export default function Videos({ avisar }) {
  const [elementos, setElementos] = useState([]); // Unifica videos y texto plano
  const [opciones, setOpciones] = useState({ planes: [], categorias: [] });
  const [estado, setEstado] = useState("cargando"); // cargando | listo | error
  const [form, setForm] = useState(null); // null | { item, tipo }
  const [filtros, setFiltros] = useState({
    texto: "",
    categoria: "",
    plan: "",
    estado: "",
  });

  const cargar = useCallback(async () => {
    setEstado("cargando");
    try {
      const [ops, listaVideos, listaTextoPlano] = await Promise.all([
        api("/admin/opciones"),
        api("/admin/videos"),
        api("/admin/texto-plano").catch(() => []),
      ]);

      const videosMarcados = (listaVideos || []).map((v) => ({
        ...v,
        __tipo: "video",
      }));
      const textosMarcados = (listaTextoPlano || []).map((tp) => ({
        ...tp,
        __tipo: "texto-plano",
      }));

      setOpciones({
        planes: Array.isArray(ops?.planes) ? ops.planes : [],
        categorias: Array.isArray(ops?.categorias) ? ops.categorias : [],
      });
      setElementos([...videosMarcados, ...textosMarcados]);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const mapaCategorias = useMemo(() => {
    const m = new Map();
    for (const c of opciones.categorias || []) {
      if (c?.id !== undefined && c?.id !== null) {
        m.set(normalizar(c.id), normalizar(c.id));
      }
      if (c?.slug) {
        m.set(normalizar(c.slug), normalizar(c.id ?? c.slug));
      }
      if (c?.nombre) {
        m.set(normalizar(c.nombre), normalizar(c.id ?? c.nombre));
      }
    }
    return m;
  }, [opciones.categorias]);

  const mapaPlanes = useMemo(() => {
    const m = new Map();
    for (const p of opciones.planes || []) {
      if (p?.id !== undefined && p?.id !== null) {
        m.set(normalizar(p.id), normalizar(p.id));
      }
      if (p?.clave) {
        m.set(normalizar(p.clave), normalizar(p.id ?? p.clave));
      }
      if (p?.nombre) {
        m.set(normalizar(p.nombre), normalizar(p.id ?? p.nombre));
      }
    }
    return m;
  }, [opciones.planes]);

  const visibles = useMemo(() => {
    const q = normalizar(filtros.texto);
    const filtroCat = normalizar(filtros.categoria);
    const filtroPlan = normalizar(filtros.plan);
    const filtroEst = normalizar(filtros.estado);

    return elementos.filter((item) => {
      const textoItem = normalizar(
        [
          item?.titulo,
          item?.descripcion,
          item?.contenido,
          item?.subtitulo,
          item?.categoriaNombre,
          item?.planNombre,
        ]
          .filter(Boolean)
          .join(" "),
      );

      const catRaw = normalizar(obtenerCategoriaId(item));
      const catResuelta = mapaCategorias.get(catRaw) || catRaw;
      const filtroCatResuelto = mapaCategorias.get(filtroCat) || filtroCat;

      const planRaw = normalizar(obtenerPlanId(item));
      const planResuelto = mapaPlanes.get(planRaw) || planRaw;
      const filtroPlanResuelto = mapaPlanes.get(filtroPlan) || filtroPlan;

      const publicado = estaPublicado(item);

      const coincideTexto = !q || textoItem.includes(q);
      const coincideCat = !filtroCat || catResuelta === filtroCatResuelto;
      const coincidePlan = !filtroPlan || planResuelto === filtroPlanResuelto;
      const coincideEstado =
        !filtroEst ||
        (filtroEst === "publicado" && publicado) ||
        (filtroEst === "borrador" && !publicado);

      return coincideTexto && coincideCat && coincidePlan && coincideEstado;
    });
  }, [elementos, filtros, mapaCategorias, mapaPlanes]);

  const totales = useMemo(() => {
    const publicados = elementos.filter((i) => estaPublicado(i)).length;
    const minutos = Math.round(
      elementos.reduce((s, i) => s + (Number(i.duracionSeg) || 0), 0) / 60,
    );
    return {
      total: elementos.length,
      publicados,
      borradores: elementos.length - publicados,
      minutos,
    };
  }, [elementos]);

  const alGuardar = (item, editado) => {
    const itemMarcado = {
      ...item,
      __tipo: esTextoPlano(item) ? "texto-plano" : "video",
    };
    setElementos((lista) =>
      editado
        ? lista.map((i) => (mismoElemento(i, itemMarcado) ? itemMarcado : i))
        : [itemMarcado, ...lista],
    );
    setForm(null);
    avisar(
      editado
        ? "Cambios guardados"
        : estaPublicado(itemMarcado)
          ? "Publicado en la app"
          : "Guardado como borrador",
    );
  };

  const publicar = async (item, publicado) => {
    try {
      const endpoint = esTextoPlano(item)
        ? `/admin/texto-plano/${item.id}/publicado`
        : `/admin/videos/${item.id}/publicado`;
      const actualizado = await api(endpoint, {
        method: "PATCH",
        body: { publicado },
      });
      const actualizadoMarcado = {
        ...actualizado,
        __tipo:
          item.__tipo || (esTextoPlano(actualizado) ? "texto-plano" : "video"),
      };

      setElementos((lista) =>
        lista.map((i) =>
          mismoElemento(i, actualizadoMarcado) ? actualizadoMarcado : i,
        ),
      );
      avisar(publicado ? "Ya aparece en la app" : "Se ocultó de la app");
    } catch (err) {
      avisar(err.message, "error");
    }
  };

  const borrar = async (item) => {
    try {
      const endpoint = esTextoPlano(item)
        ? `/admin/texto-plano/${item.id}`
        : `/admin/videos/${item.id}`;
      await api(endpoint, { method: "DELETE" });
      setElementos((lista) => lista.filter((i) => !mismoElemento(i, item)));
      avisar("Elemento borrado");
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
        <Loader2 size={30} className="girando" /> Cargando catálogo completo...
      </div>
    );
  }
  if (estado === "error") {
    return (
      <div className="estado-pagina">
        <WifiOff size={30} strokeWidth={1.6} />
        <p>
          No se pudo conectar con la API. Revisa que el servidor esté encendido.
        </p>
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
          <h1 className="encabezado__titulo">Contenido</h1>
          <p className="encabezado__sub">
            Administra los videos y recursos multiformato que aparecen en la app
            de tus clientes.
          </p>
        </div>
        <button
          className="btn btn--primario"
          onClick={() => setForm({ item: null })}
        >
          <Plus size={18} strokeWidth={2.4} /> Subir contenido
        </button>
      </div>

      <div className="resumen">
        <Dato valor={totales.total} texto="Total elementos" />
        <Dato valor={totales.publicados} texto="Publicados" acento />
        <Dato valor={totales.borradores} texto="Borradores" />
        <Dato valor={totales.minutos} texto="Minutos aprox." />
      </div>

      {elementos.length > 0 && (
        <div className="filtros">
          <label className="buscador">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar en el catálogo"
              value={filtros.texto}
              onChange={(e) => cambiarFiltro("texto", e.target.value)}
              aria-label="Buscar"
            />
          </label>
          <Select
            value={filtros.categoria}
            onChange={(v) => cambiarFiltro("categoria", v)}
            aria-label="Filtrar por categoría"
          >
            <option value="">Todas las categorías</option>
            {opciones.categorias.map((c) => (
              <option key={c.id} value={String(c.id)}>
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
              <option key={p.id} value={String(p.id)}>
                {p.nombre}
              </option>
            ))}
          </Select>
          <Select
            value={filtros.estado}
            onChange={(v) => cambiarFiltro("estado", v)}
            aria-label="Filtrar por estado"
          >
            <option value="">Todos</option>
            <option value="publicado">Publicados</option>
            <option value="borrador">Borradores</option>
          </Select>
        </div>
      )}

      {elementos.length === 0 ? (
        <div className="vacio">
          <Film size={44} strokeWidth={1.4} />
          <h2>Aún no hay contenido cargado</h2>
          <p>Sube el primer elemento y elige su plan de acceso.</p>
          <button
            className="btn btn--primario"
            onClick={() => setForm({ item: null })}
          >
            <Plus size={18} strokeWidth={2.4} /> Subir contenido
          </button>
        </div>
      ) : visibles.length === 0 ? (
        <div className="vacio">
          <Search size={40} strokeWidth={1.4} />
          <h2>Ningún elemento coincide con la búsqueda</h2>
          {hayFiltros && (
            <button
              className="btn btn--fantasma"
              onClick={() =>
                setFiltros({ texto: "", categoria: "", plan: "", estado: "" })
              }
            >
              Quitar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="lista">
          {visibles.map((item, idx) => (
            <FilaVideo
              key={claveUnica(item, idx)}
              video={item}
              onEditar={(i) => setForm({ item: i })}
              onPublicar={publicar}
              onBorrar={borrar}
            />
          ))}
        </div>
      )}

      {form && (
        <VideoForm
          video={form.item}
          opciones={opciones}
          existentes={elementos}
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
