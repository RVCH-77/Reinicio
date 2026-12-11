import { Play, Lock, Clapperboard } from "lucide-react";
import ModuloCard from "../components/ModuloCard";
import VideosDestacados from "../components/VideosDestacados";
import Miniatura from "../components/Miniatura";
import VideoTile from "../components/VideoTile";
import TileVacio from "../components/TileVacio";
import { VIDEOS, TEXTO_PLANO, CATEGORIAS } from "../data/cursos";
import {
  puedeVer,
  buscarPlan,
  nombreCategoria,
  moduloDesbloqueado,
} from "../utils/acceso";

export default function Inicio({
  planUsuario,
  ultimoVideo,
  onAbrirVideo,
  onNavegar,
  modulosComprados = [],
  onSolicitarCompra,
}) {
  const plan = buscarPlan(planUsuario);
  const todoContenido = [...VIDEOS, ...TEXTO_PLANO];

  const disponibles = todoContenido.filter((v) =>
    puedeVer(planUsuario, v.planRequerido),
  ).length;
  const nuevos = todoContenido.filter((v) => v.nuevo);

  const recomendados = [...todoContenido]
    .filter((v) => v.id !== ultimoVideo?.id)
    .sort(
      (a, b) =>
        puedeVer(planUsuario, b.planRequerido) -
        puedeVer(planUsuario, a.planRequerido),
    )
    .slice(0, 2);

  return (
    <>
      <section className="bento bento--inicio" aria-label="Inicio">
        {/* A: Video de bienvenida / continuar */}
        {ultimoVideo ? (
          <BloqueContinuar
            video={ultimoVideo}
            planUsuario={planUsuario}
            onAbrirVideo={onAbrirVideo}
          />
        ) : (
          <article
            className="tile tile--continuar tile--sin-cursos"
            style={{ gridArea: "a" }}
          >
            <Clapperboard size={40} strokeWidth={1.4} aria-hidden="true" />
            <h2 className="tile__titulo tile__titulo--grande">
              Bienvenido a Reinicio
            </h2>
            <p className="tile__texto">
              Un verdadero reinicio se construye paso a paso. Explora los
              módulos disponibles.
            </p>
          </article>
        )}

        {/* B: Estado del plan */}
        <article className="tile tile--plan" style={{ gridArea: "b" }}>
          {plan ? (
            <>
              <div>
                <h2 className="tile__titulo">
                  Tienes el {plan.nombre.toLowerCase()}
                </h2>
                <p className="tile__texto">
                  {disponibles} de {todoContenido.length} elementos disponibles
                  para ti.
                </p>
              </div>
              <button
                className="btn btn--secundario"
                onClick={() => onNavegar("suscripciones")}
              >
                Cambiar plan
              </button>
            </>
          ) : (
            <>
              <div>
                <h2 className="tile__titulo">Aún no tienes un plan</h2>
                <p className="tile__texto">
                  Elige uno desde $50 MXN/mes para desbloquear el contenido.
                </p>
              </div>
              <button
                className="btn btn--primario"
                onClick={() => onNavegar("suscripciones")}
              >
                Ver planes
              </button>
            </>
          )}
        </article>

        {/* C y D: Recomendados */}
        {recomendados[0] ? (
          <VideoTile
            video={recomendados[0]}
            area="c"
            planUsuario={planUsuario}
            onAbrir={onAbrirVideo}
          />
        ) : (
          <TileVacio area="c" />
        )}
        {recomendados[1] ? (
          <VideoTile
            video={recomendados[1]}
            area="d"
            planUsuario={planUsuario}
            onAbrir={onAbrirVideo}
          />
        ) : (
          <TileVacio area="d" />
        )}

        {/* E: Lo nuevo */}
        <article className="tile tile--nuevos" style={{ gridArea: "e" }}>
          <h2 className="tile__titulo">
            {nuevos.length === 1
              ? "1 elemento nuevo"
              : `${nuevos.length} elementos nuevos`}
          </h2>
          {nuevos.length > 0 ? (
            <ul className="lista-simple">
              {nuevos.slice(0, 3).map((v) => (
                <li key={v.id}>
                  <button className="enlace" onClick={() => onAbrirVideo(v)}>
                    {v.titulo}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tile__texto">
              Aquí aparecerán los recursos recién publicados.
            </p>
          )}
          <button
            className="btn btn--secundario tile__cta"
            onClick={() => onNavegar("nuevo")}
          >
            Ver lo nuevo
          </button>
        </article>

        {/* F: Módulos / Categorías con candado si no hay plan */}
        <article className="tile tile--categorias" style={{ gridArea: "f" }}>
          <h2 className="tile__titulo">Explora nuestros módulos</h2>
          <div className="modulos-grid modulos-grid--inicio">
            {CATEGORIAS.map((c) => (
              <ModuloCard
                key={c.id}
                compacto
                categoria={c}
                bloqueado={
                  !moduloDesbloqueado(c.id, modulosComprados, planUsuario)
                }
                onClick={() =>
                  moduloDesbloqueado(c.id, modulosComprados, planUsuario)
                    ? onNavegar("categorias", c.id)
                    : onSolicitarCompra?.(c)
                }
              />
            ))}
          </div>
        </article>
      </section>

      <VideosDestacados
        planUsuario={planUsuario}
        modulosComprados={modulosComprados}
        onAbrirVideo={onAbrirVideo}
        onBloqueado={(v) => onSolicitarCompra?.({ id: v.categoria })}
      />
    </>
  );
}

function BloqueContinuar({ video, planUsuario, onAbrirVideo }) {
  const libre = puedeVer(planUsuario, video.planRequerido);
  const esTextoPlano = "imagenUrl" in video || "pdfUrl" in video;

  return (
    <article className="tile tile--continuar" style={{ gridArea: "a" }}>
      <Miniatura video={video} libre={libre} />
      <p className="tile__meta">
        {libre ? "Video de bienvenida / Continúa" : "Empieza por aquí"}
      </p>
      <h2 className="tile__titulo tile__titulo--grande">{video.titulo}</h2>
      <p className="tile__texto">
        {nombreCategoria(video.categoria)}
        {video.duracion ? `, ${video.duracion}` : " • Material complementario"}
      </p>
      {libre && !esTextoPlano && (
        <div className="progreso" aria-label="Avance del 35%">
          <span style={{ width: "35%" }} />
        </div>
      )}
      <button
        className="btn btn--primario tile__cta"
        onClick={() => onAbrirVideo(video)}
      >
        {libre ? (
          <>
            <Play size={18} fill="currentColor" /> Ver contenido
          </>
        ) : (
          <>
            <Lock size={18} /> Desbloquear acceso
          </>
        )}
      </button>
    </article>
  );
}
