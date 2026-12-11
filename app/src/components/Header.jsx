import { useState } from "react";
import {
  Power,
  Search,
  Instagram,
  Youtube,
  Facebook,
  Share2,
  HelpCircle,
} from "lucide-react";
import MenuUsuario from "./MenuUsuario";
import MenuDescargas from "./MenuDescargas";
import SelectorEstado from "./SelectorEstado";
import { CATEGORIAS } from "../data/cursos";

const normalizar = (t = "") =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export default function Header({
  busqueda,
  onBuscar,
  onElegirCategoria,
  onInicio,
  onAyuda,
  planUsuario,
  suscripcion,
  onIrPlanes,
  onCancelar,
  onCerrarSesion,
  estado,
  onEstado,
}) {
  const [enfocado, setEnfocado] = useState(false);
  const q = normalizar(busqueda);

  const catalogosFiltrados = q
    ? CATEGORIAS.filter(
        (c) =>
          normalizar(c.nombre).includes(q) ||
          normalizar(String(c.id)).includes(q),
      )
    : CATEGORIAS;

  const seleccionarCatalogo = (catId) => {
    setEnfocado(false);
    onBuscar("");
    onElegirCategoria?.(catId);
  };

  return (
    <header className="header">
      {/* Izquierda: Logo + Ayuda / FAQs */}
      <div className="header__izquierda">
        <button
          className="header__logo"
          onClick={onInicio}
          aria-label="Ir a inicio"
        >
          <Power size={48} strokeWidth={2.6} />
        </button>

        <button type="button" className="header__enlace" onClick={onAyuda}>
          <HelpCircle size={15} aria-hidden="true" /> Ayuda / FAQs
        </button>
      </div>

      {/* Centro: Síguenos */}
      <div className="header__centro">
        <div className="siguenos">
          <span>Síguenos</span>
          <a
            href="https://www.instagram.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
          >
            <Instagram size={16} />
          </a>
          <a
            href="https://www.tiktok.com"
            target="_blank"
            rel="noreferrer"
            aria-label="TikTok"
          >
            <Share2 size={16} />
          </a>
          <a
            href="https://www.youtube.com"
            target="_blank"
            rel="noreferrer"
            aria-label="YouTube"
          >
            <Youtube size={16} />
          </a>
          <a
            href="https://www.facebook.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Facebook"
          >
            <Facebook size={16} />
          </a>
        </div>
      </div>

      {/* Derecha: ? + Buscador + Descargas + Usuario */}
      <div className="header__acciones">
        <button className="btn-ayuda" onClick={onAyuda} aria-label="Ayuda">
          ?
        </button>

        <div className="buscador-contenedor">
          <label className="buscador">
            <Search size={26} strokeWidth={1.8} aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar catálogos o cursos (Mente, Jurídico...)"
              value={busqueda}
              onFocus={() => setEnfocado(true)}
              onBlur={() => setTimeout(() => setEnfocado(false), 180)}
              onChange={(e) => {
                onBuscar(e.target.value);
                setEnfocado(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  onBuscar("");
                  setEnfocado(false);
                }
                if (e.key === "Enter" && q && catalogosFiltrados.length === 1) {
                  e.preventDefault();
                  seleccionarCatalogo(catalogosFiltrados[0].id);
                }
              }}
              aria-label="Buscar catálogos y cursos"
            />
          </label>

          {enfocado && catalogosFiltrados.length > 0 && (
            <div className="desplegable desplegable--buscador">
              <div className="desplegable__titulo">Catálogos / Módulos</div>
              {catalogosFiltrados.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="desplegable__item"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    seleccionarCatalogo(c.id);
                  }}
                >
                  {c.nombre}
                </button>
              ))}
            </div>
          )}
        </div>

        <SelectorEstado estado={estado} onCambiar={onEstado} />

        <MenuDescargas
          planUsuario={planUsuario}
          estado={estado}
          onIrPlanes={onIrPlanes}
        />

        <MenuUsuario
          suscripcion={suscripcion}
          onIrPlanes={onIrPlanes}
          onCancelar={onCancelar}
          onCerrarSesion={onCerrarSesion}
        />
      </div>
    </header>
  );
}
