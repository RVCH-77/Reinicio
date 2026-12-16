import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Lock,
  Play,
  Signal,
} from "lucide-react";
import IconoCategoria from "./IconoCategoria";
import { VIDEOS, TEXTO_PLANO } from "../data/cursos";
import {
  descripcionModulo,
  slugModulo,
  subcategoriasIniciales,
} from "../data/modulos";
import { puedeVer, nivelDe } from "../utils/acceso";
import { formatoFecha } from "../utils/fechas";

const normalizarTexto = (t = "") =>
  String(t ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
const igual = (a, b) => normalizarTexto(a) === normalizarTexto(b);

const NIVELES = { 1: "Inicial", 2: "Intermedio", 3: "Avanzado" };

const leer = (clave) => {
  try {
    const v = JSON.parse(localStorage.getItem(clave) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

const guardar = (clave, valor) => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // sin almacenamiento disponible: se ignora
  }
};

const normalizarTextoPlano = (tp) => ({
  ...tp,
  id: tp.id ? `tp-${tp.id}` : tp.id,
  miniaturaUrl: tp.imagenUrl || tp.miniaturaUrl || null,
  descripcion: tp.descripcion || tp.titulo || "",
  planRequerido: tp.planRequerido || tp.planClave || "estandar",
});

// Pantalla de un curso/módulo: progreso, tira de videos, reproductor y panel de detalle.
export default function ModuloVista({ categoria, planUsuario, onAbrirVideo }) {
  const [filtro, setFiltro] = useState("todos");
  const [sub, setSub] = useState("todas");
  const [activoId, setActivoId] = useState(null);
  const [vistos, setVistos] = useState(() => leer("reinicio_vistos"));
  const [destacados, setDestacados] = useState(() =>
    leer("reinicio_destacados"),
  );
  const tira = useRef(null);

  useEffect(() => {
    setFiltro("todos");
    setSub("todas");
    setActivoId(null);
  }, [categoria.id]);

  // Submenú de categorías del módulo: solo las propias del módulo actual.
  const subcategorias = useMemo(() => {
    const lista = [...subcategoriasIniciales(categoria.nombre)];
    const deVideos = VIDEOS.filter((v) => v.categoria === categoria.id);
    deVideos.forEach((v) => {
      const nombre =
        typeof v.subcategoria === "string" ? v.subcategoria.trim() : "";
      if (nombre && !lista.some((s) => igual(s, nombre))) lista.push(nombre);
    });
    return lista;
  }, [categoria.id, categoria.nombre]);

  // Solo elementos del módulo que pertenecen a una subcategoría de este módulo.
  const videos = useMemo(() => {
    const deVideos = VIDEOS.filter((v) => v.categoria === categoria.id);
    const deTextos = (TEXTO_PLANO || [])
      .filter(
        (tp) =>
          tp.categoria === categoria.id ||
          igual(tp.categoriaSlug, categoria.slug) ||
          igual(tp.categoriaNombre, categoria.nombre),
      )
      .map(normalizarTextoPlano);

    const combinados = [...deVideos, ...deTextos];
    if (!subcategorias.length) return combinados;

    return combinados.filter((item) =>
      subcategorias.some((s) => igual(item.subcategoria, s)),
    );
  }, [categoria.id, categoria.slug, categoria.nombre, subcategorias]);

  const esVisto = (v) => vistos.includes(v.id);
  const esDestacado = (v) => Boolean(v.destacado) || destacados.includes(v.id);

  const cambiar = (lista, setLista, clave, id) => {
    const nueva = lista.includes(id)
      ? lista.filter((x) => x !== id)
      : [...lista, id];
    setLista(nueva);
    guardar(clave, nueva);
  };
  const alternarVisto = (id) =>
    cambiar(vistos, setVistos, "reinicio_vistos", id);
  const alternarDestacado = (id) =>
    cambiar(destacados, setDestacados, "reinicio_destacados", id);
  const marcarVisto = (id) => {
    if (!vistos.includes(id)) cambiar(vistos, setVistos, "reinicio_vistos", id);
  };

  const moverTira = (direccion) => {
    const el = tira.current;
    if (el)
      el.scrollBy({
        left: direccion * el.clientWidth * 0.8,
        behavior: "smooth",
      });
  };

  if (!videos.length) {
    return (
      <div className="vacio">
        <IconoCategoria
          categoria={categoria.nombre}
          size={44}
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h2>Todavía no hay cursos en {categoria.nombre}</h2>
        <p>En cuanto se publiquen los verás aquí.</p>
      </div>
    );
  }

  const nVistos = videos.filter(esVisto).length;
  const nDestacados = videos.filter(esDestacado).length;
  const progreso = Math.round((nVistos / videos.length) * 100);

  const deLaCategoria =
    sub === "todas" ? videos : videos.filter((v) => igual(v.subcategoria, sub));
  const lista = deLaCategoria.filter((v) =>
    filtro === "destacados"
      ? esDestacado(v)
      : filtro === "vistos"
        ? esVisto(v)
        : true,
  );

  const activo =
    deLaCategoria.find((v) => v.id === activoId) ??
    deLaCategoria[0] ??
    videos[0];
  const numeroActivo = videos.indexOf(activo) + 1;
  const siguiente = deLaCategoria[deLaCategoria.indexOf(activo) + 1] ?? null;
  const libre = puedeVer(planUsuario, activo.planRequerido);
  const nivel = NIVELES[nivelDe(activo.planRequerido)] ?? "Inicial";

  const FILTROS = [
    ["todos", "Todos", deLaCategoria.length],
    ["destacados", "Destacados", nDestacados],
    ["vistos", "Vistos", nVistos],
  ];

  return (
    <section
      className="modulo-vista"
      data-modulo={slugModulo(categoria.nombre)}
      aria-label={`Curso ${categoria.nombre}`}
    >
      <header className="modulo-vista__cabecera">
        <span className="modulo-vista__icono">
          <IconoCategoria
            categoria={categoria.nombre}
            size={30}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </span>
        <div className="modulo-vista__titulos">
          <h2>{categoria.nombre}</h2>
          <p>{descripcionModulo(categoria.nombre)}</p>
        </div>
        <div
          className="progreso-modulo"
          role="progressbar"
          aria-valuenow={progreso}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <svg className="anillo" viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r="18" className="anillo__fondo" />
            <circle
              cx="22"
              cy="22"
              r="18"
              className="anillo__valor"
              strokeDasharray={`${(progreso / 100) * 113.1} 113.1`}
            />
          </svg>
          <div className="progreso-modulo__texto">
            <span>Tu progreso en este módulo</span>
            <strong>{progreso}% completado</strong>
          </div>
        </div>
      </header>

      {subcategorias.length > 0 && (
        <nav
          className="subcategorias"
          aria-label={`Categorías de ${categoria.nombre}`}
        >
          <span className="subcategorias__etiqueta">Categorías</span>
          <div className="chips">
            <button
              type="button"
              className={"chip" + (sub === "todas" ? " chip--activo" : "")}
              onClick={() => setSub("todas")}
            >
              Todas ({videos.length})
            </button>
            {subcategorias.map((s) => (
              <button
                key={s}
                type="button"
                className={"chip" + (sub === s ? " chip--activo" : "")}
                onClick={() => setSub(s)}
              >
                {s} ({videos.filter((v) => igual(v.subcategoria, s)).length})
              </button>
            ))}
          </div>
        </nav>
      )}

      <div className="modulo-vista__subcabecera">
        <h3>Contenido del módulo</h3>
        <div className="chips">
          {FILTROS.map(([id, texto, n]) => (
            <button
              key={id}
              type="button"
              className={"chip" + (filtro === id ? " chip--activo" : "")}
              onClick={() => setFiltro(id)}
            >
              {texto} ({n})
            </button>
          ))}
        </div>
        <div className="fila__flechas">
          <button
            className="icono-btn"
            onClick={() => moverTira(-1)}
            aria-label="Anterior"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            className="icono-btn"
            onClick={() => moverTira(1)}
            aria-label="Siguiente"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="tira" ref={tira}>
        {lista.length === 0 && (
          <p className="tira__vacio">No hay cursos en este filtro todavía.</p>
        )}
        {lista.map((v) => {
          const bloqueado = !puedeVer(planUsuario, v.planRequerido);
          return (
            <button
              key={v.id}
              type="button"
              className={
                "tira__item" + (v.id === activo.id ? " tira__item--activo" : "")
              }
              onClick={() => setActivoId(v.id)}
            >
              <span className="tira__mini">
                {v.miniaturaUrl ? (
                  <img src={v.miniaturaUrl} alt="" loading="lazy" />
                ) : (
                  <IconoCategoria
                    categoria={categoria.nombre}
                    size={34}
                    strokeWidth={1.4}
                    aria-hidden="true"
                  />
                )}
                {v.duracion && (
                  <span className="tira__duracion">{v.duracion}</span>
                )}
                {esVisto(v) && (
                  <span className="tira__estado" aria-label="Visto">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
                {!esVisto(v) && bloqueado && (
                  <span
                    className="tira__estado tira__estado--bloqueado"
                    aria-label="Bloqueado"
                  >
                    <Lock size={13} />
                  </span>
                )}
              </span>
              <span className="tira__titulo">
                {videos.indexOf(v) + 1}. {v.titulo}
              </span>
              {formatoFecha(v) && (
                <span className="tira__fecha">{formatoFecha(v)}</span>
              )}
            </button>
          );
        })}
      </div>

      {deLaCategoria.length === 0 ? (
        <p className="subcategorias__vacio">
          Aún no hay contenidos en esta categoría. Pronto se publicarán.
        </p>
      ) : (
        <div className="curso">
          <div className="curso__reproductor">
            {libre && activo.videoUrl ? (
              <video
                key={activo.id}
                className="curso__video"
                src={activo.videoUrl}
                poster={activo.miniaturaUrl ?? undefined}
                controls
                playsInline
                controlsList="nodownload"
                onEnded={() => marcarVisto(activo.id)}
              />
            ) : (
              <>
                {activo.miniaturaUrl ? (
                  <img
                    className="curso__poster"
                    src={activo.miniaturaUrl}
                    alt=""
                  />
                ) : (
                  <IconoCategoria
                    categoria={categoria.nombre}
                    className="curso__fondo"
                    strokeWidth={1}
                    aria-hidden="true"
                  />
                )}
                {!activo.miniaturaUrl && (
                  <p className="curso__titulo-grande">{activo.titulo}</p>
                )}
                {(activo.videoUrl || !libre) && (
                  <button
                    type="button"
                    className={
                      "curso__play" + (libre ? "" : " curso__play--bloqueado")
                    }
                    onClick={() => onAbrirVideo(activo)}
                    aria-label={
                      libre
                        ? `Reproducir ${activo.titulo}`
                        : `Desbloquear ${activo.titulo}`
                    }
                  >
                    {libre ? (
                      <Play size={30} fill="currentColor" />
                    ) : (
                      <Lock size={28} />
                    )}
                  </button>
                )}
              </>
            )}
          </div>

          <aside className="curso__panel">
            <h3>
              {numeroActivo}. {activo.titulo}
            </h3>
            <p className="curso__desc">{activo.descripcion}</p>
            <p className="curso__meta">
              {activo.duracion && (
                <span>
                  <Clock3 size={15} aria-hidden="true" /> {activo.duracion}
                </span>
              )}
              {formatoFecha(activo) && (
                <span>
                  <CalendarDays size={15} aria-hidden="true" />{" "}
                  {formatoFecha(activo)}
                </span>
              )}
              <span>
                <Signal size={15} aria-hidden="true" /> Nivel: {nivel}
              </span>
            </p>

            <div className="curso__acciones">
              <button
                type="button"
                className="btn btn--primario"
                onClick={() => alternarVisto(activo.id)}
              >
                <Check size={16} />{" "}
                {esVisto(activo) ? "Visto" : "Marcar como visto"}
              </button>
              <button
                type="button"
                className="btn btn--secundario"
                onClick={() => alternarDestacado(activo.id)}
              >
                <Bookmark
                  size={16}
                  fill={esDestacado(activo) ? "currentColor" : "none"}
                />
                {esDestacado(activo) ? "Guardado" : "Guardar"}
              </button>
            </div>

            {siguiente && (
              <div className="curso__siguiente-bloque">
                <small>
                  {siguiente.videoUrl ? "Siguiente video" : "Siguiente contenido"}
                </small>
                <button
                  type="button"
                  className="curso__siguiente"
                  onClick={() => setActivoId(siguiente.id)}
                >
                  <span className="curso__siguiente-mini">
                    {siguiente.miniaturaUrl ? (
                      <img src={siguiente.miniaturaUrl} alt="" />
                    ) : (
                      <Play size={16} fill="currentColor" aria-hidden="true" />
                    )}
                  </span>
                  <span className="curso__siguiente-texto">
                    <strong>
                      {videos.indexOf(siguiente) + 1}. {siguiente.titulo}
                    </strong>
                    {siguiente.duracion && (
                      <small>
                        <Clock3 size={13} aria-hidden="true" />{" "}
                        {siguiente.duracion}
                      </small>
                    )}
                  </span>
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
