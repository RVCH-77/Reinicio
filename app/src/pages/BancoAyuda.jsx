import { useEffect, useMemo, useState } from "react";
import { Plus, Send, MessageSquare, CheckSquare, Square } from "lucide-react";

const TEMAS_BANCO = [
  "Todo",
  "Contabilidad",
  "Bancario",
  "Constitución de la empresa",
  "Contenido / Redes sociales",
  "Dominio",
  "Tienda de comercio electrónico",
  "Marketing por correo electrónico",
  "Contratación",
  "Ventas",
  "Sitio web / Aplicación web",
  "Espacio de trabajo",
];

const HILOS_INICIALES = [
  {
    id: 1,
    tema: "Bancario",
    pregunta: "¿Cuál es la cuenta de banco que da mejores rendimientos?",
    respuesta: "LA de banco MIFEL, da el 8% de rendimiento",
    seguimiento: [
      { autor: "Usuario", texto: "Gracias" },
      { autor: "Comunidad", texto: "De nada" },
    ],
  },
  {
    id: 2,
    tema: "Constitución de la empresa",
    pregunta:
      "¿Qué conviene más al iniciar: persona física o constituir sociedad?",
    respuesta:
      "Depende de si operarás solo o con socios y del volumen de facturación; en muchos casos se inicia con registro fiscal ágil y se formaliza sociedad al sumar socios o contratos mayores.",
    seguimiento: [],
  },
];

export default function BancoAyuda() {
  const [compromisoAceptado, setCompromisoAceptado] = useState(false);
  const [temaActivo, setTemaActivo] = useState("Todo");
  const [hilos, setHilos] = useState(() => {
    try {
      const guardado = localStorage.getItem("reinicio_banco_ayuda");
      return guardado ? JSON.parse(guardado) : HILOS_INICIALES;
    } catch {
      return HILOS_INICIALES;
    }
  });

  const [mostrarNuevoTema, setMostrarNuevoTema] = useState(false);
  const [nuevoTemaCategoria, setNuevoTemaCategoria] = useState("Bancario");
  const [nuevaPregunta, setNuevaPregunta] = useState("");
  const [nuevaRespuesta, setNuevaRespuesta] = useState("");
  const [respuestasBorrador, setRespuestasBorrador] = useState({});

  useEffect(() => {
    try {
      localStorage.setItem("reinicio_banco_ayuda", JSON.stringify(hilos));
    } catch {
      // ignora si localStorage no está disponible
    }
  }, [hilos]);

  // Espacio listo para cargar temas desde tu API en puerto 4000 si lo deseas:
  // useEffect(() => {
  //   fetch('/api/banco-ayuda')
  //     .then((r) => (r.ok ? r.json() : null))
  //     .then((data) => {
  //       if (Array.isArray(data) && data.length > 0) setHilos(data)
  //     })
  //     .catch(() => {})
  // }, [])

  const hilosFiltrados = useMemo(() => {
    if (temaActivo === "Todo") return hilos;
    return hilos.filter((h) => h.tema === temaActivo);
  }, [hilos, temaActivo]);

  const crearTema = (e) => {
    e.preventDefault();
    if (!nuevaPregunta.trim()) return;

    const nuevo = {
      id: Date.now(),
      tema: nuevoTemaCategoria,
      pregunta: nuevaPregunta.trim(),
      respuesta:
        nuevaRespuesta.trim() ||
        "Aún sin respuesta inicial. ¡Sé el primero en aportar!",
      seguimiento: [],
    };

    setHilos((prev) => [nuevo, ...prev]);
    setNuevaPregunta("");
    setNuevaRespuesta("");
    setMostrarNuevoTema(false);
    if (temaActivo !== "Todo" && temaActivo !== nuevoTemaCategoria) {
      setTemaActivo("Todo");
    }
  };

  const enviarSeguimiento = (hiloId) => {
    const texto = (respuestasBorrador[hiloId] || "").trim();
    if (!texto) return;

    setHilos((prev) =>
      prev.map((h) =>
        h.id === hiloId
          ? {
              ...h,
              seguimiento: [...h.seguimiento, { autor: "Tú", texto }],
            }
          : h,
      ),
    );
    setRespuestasBorrador((prev) => ({ ...prev, [hiloId]: "" }));
  };

  return (
    <section
      aria-label="Banco de ayuda"
      style={{
        display: "block",
        width: "100%",
        marginTop: "12px",
      }}
    >
      <div
        style={{
          borderRadius: "28px",
          border: "2px solid rgba(139, 92, 246, 0.55)",
          background: "#111111",
          padding: "24px clamp(16px, 3vw, 32px)",
          color: "#f4f4f4",
        }}
      >
        {/* Cabecera + Nuevo tema (+) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            marginBottom: "18px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ width: "110px" }} aria-hidden="true" />
          <h2
            style={{
              fontSize: "1.35rem",
              fontWeight: 800,
              textAlign: "center",
              flex: 1,
              color: "#f4f4f4",
            }}
          >
            BANCO DE AYUDA
          </h2>
          <button
            type="button"
            onClick={() => setMostrarNuevoTema((v) => !v)}
            style={{
              background: "none",
              border: "none",
              color: "#f4f4f4",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: "pointer",
            }}
          >
            <span>Nuevo tema</span>
            <Plus size={22} strokeWidth={2.5} />
          </button>
        </div>

        {/* Casilla de compromiso */}
        <div
          role="checkbox"
          aria-checked={compromisoAceptado}
          tabIndex={0}
          onClick={() => setCompromisoAceptado((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              setCompromisoAceptado((v) => !v);
            }
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            marginBottom: "20px",
            cursor: "pointer",
            userSelect: "none",
          }}
        >
          {compromisoAceptado ? (
            <CheckSquare size={26} color="#2bea5f" style={{ flexShrink: 0 }} />
          ) : (
            <Square size={26} color="#8a8a8a" style={{ flexShrink: 0 }} />
          )}
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              letterSpacing: "0.01em",
              lineHeight: 1.35,
              textTransform: "uppercase",
              color: compromisoAceptado ? "#f4f4f4" : "#8a8a8a",
            }}
          >
            ME COMPROMETO A AYUDAR A LOS DEMÁS EN SITUACIONES SIMILARES A LA
            MÍA, YA SEA CON ALGÚN DESCUENTO, CONSEJO O RESPONDIENDO ALGUNA DUDA
            DE LOS TEMAS QUE DOMINO EN LA MEDIDA DE MIS POSIBILIDADES
          </span>
        </div>

        {/* Formulario para agregar nuevo tema */}
        {mostrarNuevoTema && (
          <form
            onSubmit={crearTema}
            style={{
              display: "grid",
              gap: "12px",
              padding: "16px",
              marginBottom: "20px",
              borderRadius: "16px",
              background: "#191919",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <label
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  flex: "1 1 220px",
                }}
              >
                <span style={{ fontSize: "0.82rem", color: "#8a8a8a" }}>
                  Tema
                </span>
                <select
                  value={nuevoTemaCategoria}
                  onChange={(e) => setNuevoTemaCategoria(e.target.value)}
                  style={{
                    height: "42px",
                    padding: "0 12px",
                    borderRadius: "10px",
                    background: "#000000",
                    color: "#f4f4f4",
                    border: "1px solid rgba(255,255,255,0.16)",
                  }}
                >
                  {TEMAS_BANCO.filter((t) => t !== "Todo").map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  flex: "2 1 320px",
                }}
              >
                <span style={{ fontSize: "0.82rem", color: "#8a8a8a" }}>
                  Pregunta o duda
                </span>
                <input
                  type="text"
                  placeholder="Escribe tu pregunta..."
                  value={nuevaPregunta}
                  onChange={(e) => setNuevaPregunta(e.target.value)}
                  required
                  style={{
                    height: "42px",
                    padding: "0 12px",
                    borderRadius: "10px",
                    background: "#000000",
                    color: "#f4f4f4",
                    border: "1px solid rgba(255,255,255,0.16)",
                  }}
                />
              </label>
            </div>

            <label
              style={{ display: "flex", flexDirection: "column", gap: "6px" }}
            >
              <span style={{ fontSize: "0.82rem", color: "#8a8a8a" }}>
                Respuesta inicial / aporte (opcional)
              </span>
              <input
                type="text"
                placeholder="Comparte una respuesta o consejo..."
                value={nuevaRespuesta}
                onChange={(e) => setNuevaRespuesta(e.target.value)}
                style={{
                  height: "42px",
                  padding: "0 12px",
                  borderRadius: "10px",
                  background: "#000000",
                  color: "#f4f4f4",
                  border: "1px solid rgba(255,255,255,0.16)",
                }}
              />
            </label>

            <div
              style={{
                display: "flex",
                gap: "10px",
                justifyContent: "flex-end",
              }}
            >
              <button
                type="button"
                className="btn btn--secundario"
                onClick={() => setMostrarNuevoTema(false)}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn--primario">
                Publicar tema
              </button>
            </div>
          </form>
        )}

        {/* Chips de temas */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "24px",
          }}
        >
          {TEMAS_BANCO.map((tema) => {
            const activo = temaActivo === tema;
            return (
              <button
                key={tema}
                type="button"
                onClick={() => setTemaActivo(tema)}
                style={{
                  padding: "8px 16px",
                  borderRadius: "999px",
                  border: activo ? "1px solid #2bea5f" : "1px solid #242424",
                  background: activo ? "#2bea5f" : "#191919",
                  color: activo ? "#000000" : "#f4f4f4",
                  fontSize: "0.9rem",
                  fontWeight: activo ? 700 : 500,
                  cursor: "pointer",
                }}
              >
                {tema}
              </button>
            );
          })}
        </div>

        {/* Listado de preguntas, respuestas y seguimiento */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {hilosFiltrados.map((hilo) => (
            <article
              key={hilo.id}
              style={{
                padding: "18px 20px",
                borderRadius: "16px",
                background: "#191919",
                border: "1px solid rgba(255,255,255,0.08)",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                }}
              >
                <span
                  style={{
                    fontSize: "0.78rem",
                    color: "#2bea5f",
                    fontWeight: 700,
                  }}
                >
                  {hilo.tema}
                </span>
                <MessageSquare size={15} style={{ opacity: 0.6 }} />
              </div>

              <h3
                style={{
                  fontSize: "1.05rem",
                  fontWeight: 700,
                  color: "#f4f4f4",
                }}
              >
                {hilo.pregunta}
              </h3>
              <p style={{ fontSize: "0.95rem", color: "#f4f4f4" }}>
                <strong>Respuesta:</strong> {hilo.respuesta}
              </p>

              {hilo.seguimiento.length > 0 && (
                <div
                  style={{
                    marginTop: "4px",
                    paddingLeft: "12px",
                    borderLeft: "2px solid rgba(255,255,255,0.16)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                    fontSize: "0.9rem",
                    color: "#8a8a8a",
                  }}
                >
                  {hilo.seguimiento.map((msg, idx) => (
                    <div key={idx}>
                      <span>→ {msg.texto}</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                <input
                  type="text"
                  placeholder="Responder o escribir → Gracias / De nada..."
                  value={respuestasBorrador[hilo.id] || ""}
                  onChange={(e) =>
                    setRespuestasBorrador((prev) => ({
                      ...prev,
                      [hilo.id]: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      enviarSeguimiento(hilo.id);
                    }
                  }}
                  style={{
                    flex: 1,
                    height: "38px",
                    padding: "0 12px",
                    borderRadius: "999px",
                    background: "#000000",
                    color: "#f4f4f4",
                    border: "1px solid rgba(255,255,255,0.16)",
                    fontSize: "0.88rem",
                  }}
                />
                <button
                  type="button"
                  aria-label="Enviar respuesta"
                  onClick={() => enviarSeguimiento(hilo.id)}
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.16)",
                    background: "#242424",
                    color: "#f4f4f4",
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <Send size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
