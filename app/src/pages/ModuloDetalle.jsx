import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Star,
  FileDown,
  Play,
} from "lucide-react";
import { VIDEOS, TEXTO_PLANO } from "../data/cursos";
import { puedeVer } from "../utils/acceso";

const ESTADOS_FALLBACK = ["Guanajuato", "CDMX", "Veracruz"];

const SUBMENUS_POR_MODULO = {
  juridico: [
    "Elegir un buen abogado",
    "Ley igualdad hombres",
    "Ley civil",
    "Ley penal",
  ],
  "lo juridico": [
    "Elegir un buen abogado",
    "Ley igualdad hombres",
    "Ley civil",
    "Ley penal",
  ],
  cuerpo: ["Tus hijos", "Los 4 acuerdos", "Nueva pareja"],
  mente: ["Tus hijos", "Los 4 acuerdos", "Nueva pareja"],
  yo: ["Tus hijos", "Los 4 acuerdos", "Nueva pareja"],
  finanzas: ["Tus hijos", "Los 4 acuerdos", "Nueva pareja"],
  "proyecto-de-vida": ["Tus hijos", "Los 4 acuerdos", "Nueva pareja"],
  "proyecto de vida": ["Tus hijos", "Los 4 acuerdos", "Nueva pareja"],
};

const SUBMENU_DEFAULT = ["Tus hijos", "Los 4 acuerdos", "Nueva pareja"];

export default function ModuloDetalle({
  categoria = "cuerpo",
  planUsuario,
  onIrPlanes,
  onAbrirVideo,
}) {
  const [estadosRepublica, setEstadosRepublica] = useState(ESTADOS_FALLBACK);
  const [cargandoEstados, setCargandoEstados] = useState(false);
  const [estadoRep, setEstadoRep] = useState("Guanajuato");
  const [rama, setRama] = useState("CIVIL");
  const [subseccion, setSubseccion] = useState("");
  const [modoVista, setModoVista] = useState("modulos"); // 'bienvenida' | 'modulos' | 'checkout'
  const [destacadosIds, setDestacadosIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("reinicio_destacados") || "[]");
    } catch {
      return [];
    }
  });

  // Espacio reservado para consultar la API de estados de la República en todas las secciones
  useEffect(() => {
    let activo = true;

    const cargarEstados = async () => {
      setCargandoEstados(true);
      try {
        // TODO: Conectar aquí tu endpoint real de estados, por ejemplo:
        // const resp = await fetch('/api/estados')
        // if (!resp.ok) throw new Error('Error al cargar estados')
        // const data = await resp.json()
        // const lista = Array.isArray(data) ? data : (data.estados || [])
        // if (activo && lista.length > 0) {
        //   setEstadosRepublica(lista)
        // }
      } catch (err) {
        console.error("Error cargando estados:", err);
        if (activo) setEstadosRepublica(ESTADOS_FALLBACK);
      } finally {
        if (activo) setCargandoEstados(false);
      }
    };

    cargarEstados();
    return () => {
      activo = false;
    };
  }, []);

  const opcionesSubmenu = useMemo(() => {
    const clave = String(categoria || "")
      .toLowerCase()
      .trim();
    return SUBMENUS_POR_MODULO[clave] || SUBMENU_DEFAULT;
  }, [categoria]);

  useEffect(() => {
    setSubseccion("");
  }, [categoria]);

  const videosModulo = useMemo(() => {
    const filtrados = VIDEOS.filter(
      (v) =>
        String(v.categoria || "").toLowerCase() ===
        String(categoria || "").toLowerCase(),
    );
    return filtrados.length > 0 ? filtrados : VIDEOS;
  }, [categoria]);

  const [indiceCarrusel, setIndiceCarrusel] = useState(0);
  const [videoActivo, setVideoActivo] = useState(null);

  useEffect(() => {
    setIndiceCarrusel(0);
    setVideoActivo(videosModulo[0] ?? null);
  }, [videosModulo]);

  useEffect(() => {
    localStorage.setItem("reinicio_destacados", JSON.stringify(destacadosIds));
  }, [destacadosIds]);

  const toggleDestacado = (id) => {
    setDestacadosIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const masVisto = useMemo(
    () =>
      [...videosModulo].sort(
        (a, b) =>
          (b.vistas ?? b.reproducciones ?? b.id ?? 0) -
          (a.vistas ?? a.reproducciones ?? a.id ?? 0),
      )[0] ?? null,
    [videosModulo],
  );

  const masVueltoAVer = useMemo(
    () =>
      [...videosModulo].sort(
        (a, b) =>
          (b.repeticiones ?? b.vueltoAVer ?? ((b.id ?? 0) * 5) % 13) -
          (a.repeticiones ?? a.vueltoAVer ?? ((a.id ?? 0) * 5) % 13),
      )[0] ?? null,
    [videosModulo],
  );

  const recomendacionPerfil = useMemo(() => {
    try {
      const perfil = JSON.parse(
        localStorage.getItem("reinicio_perfil") || "null",
      );
      const motivo = (perfil?.motivo || "").toLowerCase();
      if (motivo) {
        const match = videosModulo.find((v) =>
          `${v.titulo ?? ""} ${v.descripcion ?? ""}`
            .toLowerCase()
            .includes(motivo.split(" ")[0]),
        );
        if (match) return match;
      }
    } catch {
      // ignora error de parseo
    }
    return videosModulo[1] ?? videosModulo[0] ?? null;
  }, [videosModulo]);

  const pdfRelacionado = useMemo(
    () => TEXTO_PLANO.find((tp) => tp.pdfUrl) ?? null,
    [],
  );

  const actual = videoActivo ?? videosModulo[0] ?? null;
  const desbloqueado = actual
    ? puedeVer(planUsuario, actual.planRequerido)
    : false;

  const moverCarrusel = (delta) => {
    if (!videosModulo.length) return;
    const siguiente =
      (indiceCarrusel + delta + videosModulo.length) % videosModulo.length;
    setIndiceCarrusel(siguiente);
    setVideoActivo(videosModulo[siguiente]);
  };

  return (
    <section aria-label="Vista de módulo y videos">
      {/* Barra superior presente en todas las secciones */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.6rem",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "1.25rem",
          padding: "0.75rem 1rem",
          borderRadius: "10px",
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <button
            type="button"
            className={`btn ${modoVista === "bienvenida" ? "btn--primario" : ""}`}
            onClick={() => setModoVista("bienvenida")}
          >
            Video de bienvenida
          </button>
          <button
            type="button"
            className={`btn ${modoVista === "modulos" ? "btn--primario" : ""}`}
            onClick={() => setModoVista("modulos")}
          >
            Video módulos
          </button>
          <button
            type="button"
            className={`btn ${modoVista === "checkout" ? "btn--primario" : ""}`}
            onClick={() => setModoVista("checkout")}
          >
            Comprar / Pasarela / Perfil
          </button>
        </div>

        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          {pdfRelacionado?.pdfUrl && (
            <a
              href={pdfRelacionado.pdfUrl}
              download
              className="btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
              }}
            >
              <FileDown size={15} /> DESCARGAR PDF'S
            </a>
          )}

          {["CIVIL", "PENAL"].map((r) => (
            <button
              key={r}
              type="button"
              className={`btn ${rama === r ? "btn--primario" : ""}`}
              onClick={() => setRama(r)}
            >
              {r}
            </button>
          ))}

          <select
            aria-label="Estado de la República"
            value={estadoRep}
            disabled={cargandoEstados}
            onChange={(e) => setEstadoRep(e.target.value)}
            style={{
              padding: "0.45rem 0.7rem",
              borderRadius: "8px",
              background: "rgba(0,0,0,0.5)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            {estadosRepublica.map((edo) => {
              const valor =
                typeof edo === "string" ? edo : (edo.nombre ?? edo.id);
              const etiqueta =
                typeof edo === "string" ? edo : (edo.nombre ?? edo.id);
              return (
                <option key={valor} value={valor}>
                  {etiqueta}
                </option>
              );
            })}
          </select>

          <select
            aria-label="Submenú de sección"
            value={subseccion}
            onChange={(e) => setSubseccion(e.target.value)}
            style={{
              padding: "0.45rem 0.7rem",
              borderRadius: "8px",
              background: "rgba(0,0,0,0.5)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            <option value="">Submenú sección...</option>
            {opcionesSubmenu.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* DIAPOSITIVA 5: VIDEO DE BIENVENIDA */}
      {modoVista === "bienvenida" && (
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h2
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              marginBottom: "1rem",
            }}
          >
            VIDEO DE BIENVENIDA
          </h2>
          <div
            style={{
              maxWidth: "780px",
              margin: "0 auto",
              borderRadius: "14px",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.14)",
              background: "#000",
              padding: "1.5rem",
            }}
          >
            <p
              style={{
                fontSize: "1.3rem",
                fontWeight: 800,
                marginBottom: "1rem",
              }}
            >
              UN VERDADERO REINICIO SE CONSTRUYE PASO A PASO
            </p>
            {actual?.videoUrl ? (
              <video
                src={actual.videoUrl}
                controls
                poster={actual.miniaturaUrl || undefined}
                style={{
                  width: "100%",
                  maxHeight: "420px",
                  borderRadius: "10px",
                }}
              />
            ) : (
              <p style={{ opacity: 0.75 }}>
                Video de bienvenida listo para reproducir.
              </p>
            )}
          </div>
        </div>
      )}

      {/* DIAPOSITIVA 6: VIDEO MODULOS */}
      {modoVista === "modulos" && (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              marginBottom: "1rem",
            }}
          >
            <button
              type="button"
              className="btn"
              onClick={() => moverCarrusel(-1)}
              aria-label="Anterior en tira"
            >
              <ChevronLeft size={18} />
            </button>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "0.65rem",
                flex: 1,
              }}
            >
              {videosModulo.slice(0, 6).map((vid) => {
                const esDestacado = destacadosIds.includes(vid.id);
                const activo = actual?.id === vid.id;
                return (
                  <div
                    key={vid.id}
                    style={{
                      borderRadius: "10px",
                      padding: "0.55rem",
                      background: activo
                        ? "rgba(255,255,255,0.1)"
                        : "rgba(255,255,255,0.04)",
                      border: activo
                        ? "1px solid #22c55e"
                        : "1px solid rgba(255,255,255,0.1)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "0.4rem",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setVideoActivo(vid)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "inherit",
                        textAlign: "left",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: "0.85rem" }}>
                        {vid.titulo}
                      </div>
                      <div style={{ fontSize: "0.72rem", opacity: 0.7 }}>
                        {vid.fecha || "Actualizado"}
                      </div>
                    </button>

                    <button
                      type="button"
                      className="btn"
                      style={{
                        padding: "0.25rem 0.45rem",
                        fontSize: "0.72rem",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        alignSelf: "flex-start",
                      }}
                      onClick={() => toggleDestacado(vid.id)}
                    >
                      <Star size={12} fill={esDestacado ? "#facc15" : "none"} />
                      {esDestacado ? "Destacado" : "Destacar"}
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="btn"
              onClick={() => moverCarrusel(1)}
              aria-label="Siguiente en tira"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Reproductor central con flechas */}
          {actual && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                marginBottom: "1.5rem",
              }}
            >
              <button
                type="button"
                className="btn"
                onClick={() => moverCarrusel(-1)}
                aria-label="Video anterior"
              >
                <ChevronLeft size={22} />
              </button>

              <div
                style={{
                  flex: 1,
                  borderRadius: "14px",
                  padding: "1.25rem",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.12)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    marginBottom: "0.5rem",
                  }}
                >
                  <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>
                    {actual.titulo}
                  </h3>
                  <span style={{ fontSize: "0.8rem", opacity: 0.75 }}>
                    {rama} · {estadoRep}
                    {subseccion ? ` · ${subseccion}` : ""}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: "0.9rem",
                    opacity: 0.85,
                    marginBottom: "1rem",
                  }}
                >
                  {actual.descripcion}
                </p>

                {desbloqueado ? (
                  <div
                    style={{
                      display: "flex",
                      gap: "0.75rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn--primario"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                      }}
                      onClick={() => onAbrirVideo?.(actual)}
                    >
                      <Play size={16} /> Reproducir video
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        color: "#facc15",
                      }}
                    >
                      <Lock size={16} /> Contenido bloqueado
                    </span>
                    <button
                      type="button"
                      className="btn btn--primario"
                      onClick={onIrPlanes}
                    >
                      Desbloquear acceso
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="btn"
                onClick={() => moverCarrusel(1)}
                aria-label="Video siguiente"
              >
                <ChevronRight size={22} />
              </button>
            </div>
          )}

          {/* Indicadores pedidos al pie de los videos */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "0.85rem",
            }}
          >
            <div
              style={{
                padding: "0.9rem",
                borderRadius: "10px",
                background: "rgba(255,255,255,0.04)",
              }}
            >
              <div style={{ fontSize: "0.78rem", opacity: 0.7 }}>
                Cuál es el más visto
              </div>
              <div style={{ fontWeight: 700, marginTop: "0.25rem" }}>
                {masVisto?.titulo || "Sin datos"}
              </div>
            </div>

            <div
              style={{
                padding: "0.9rem",
                borderRadius: "10px",
                background: "rgba(255,255,255,0.04)",
              }}
            >
              <div style={{ fontSize: "0.78rem", opacity: 0.7 }}>
                El más vuelto a ver
              </div>
              <div style={{ fontWeight: 700, marginTop: "0.25rem" }}>
                {masVueltoAVer?.titulo || "Sin datos"}
              </div>
            </div>

            <div
              style={{
                padding: "0.9rem",
                borderRadius: "10px",
                background: "rgba(255,255,255,0.04)",
              }}
            >
              <div style={{ fontSize: "0.78rem", opacity: 0.7 }}>
                Recomendar contenido en base a su perfil
              </div>
              <div style={{ fontWeight: 700, marginTop: "0.25rem" }}>
                {recomendacionPerfil?.titulo || "Sin datos"}
              </div>
            </div>
          </div>
        </>
      )}

      {/* DIAPOSITIVA 4: PRECIOS MENSUALES Y PERFIL */}
      {modoVista === "checkout" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.25rem",
          }}
        >
          <div
            style={{
              padding: "1.25rem",
              borderRadius: "12px",
              background: "rgba(255,255,255,0.04)",
            }}
          >
            <h3
              style={{
                fontSize: "1.15rem",
                fontWeight: 700,
                marginBottom: "0.75rem",
              }}
            >
              PRECIOS MENSUAL
            </h3>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              <li>• $50 PESOS cada sección (unitario)</li>
              <li>• $100 pesos (3 secciones)</li>
              <li>• $200 pesos (todas las 6 secciones)</li>
            </ul>
          </div>

          <div
            style={{
              padding: "1.25rem",
              borderRadius: "12px",
              background: "rgba(255,255,255,0.04)",
            }}
          >
            <h3
              style={{
                fontSize: "1.15rem",
                fontWeight: 700,
                marginBottom: "0.75rem",
              }}
            >
              COMPRAR / PASARELA DE PAGOS / PERFIL
            </h3>
            <div style={{ display: "grid", gap: "0.55rem" }}>
              <input type="text" placeholder="Nombre" />
              <input type="number" placeholder="Edad" />
              <input type="text" placeholder="Ciudad" />
              <input type="text" placeholder="Usuario" />
              <input type="password" placeholder="Pass" />
              <input type="email" placeholder="Correo electrónico" />
              <input type="tel" placeholder="WhatsApp" />
              <input type="text" placeholder="Datos bancarios" />
              <select defaultValue="">
                <option value="" disabled>
                  ¿Por qué estás aquí?
                </option>
                <option>Terminé con mi pareja actual</option>
                <option>Me terminó mi pareja actual</option>
                <option>Estoy pensando en terminar con mi pareja actual</option>
                <option>Quiero recuperar a mi pareja actual</option>
                <option>Quiero recuperarme y/o aprender a estar solo</option>
              </select>
              <select defaultValue="">
                <option value="" disabled>
                  ¿Cómo te enteraste de nosotros?
                </option>
                <option>TikTok</option>
                <option>Instagram</option>
                <option>Facebook</option>
                <option>YouTube</option>
                <option>Espectaculares</option>
                <option>Recomendación</option>
              </select>
              <input
                type="text"
                placeholder="¿A qué te dedicas? (Banco de ayuda)"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
