export default function NavBar({ pagina, onNavegar }) {
  return (
    <div className="nav-contenedor">
      <nav className="nav" aria-label="Secciones">
        <button
          type="button"
          className={
            "nav__item" + (pagina === "categorias" ? " nav__item--activo" : "")
          }
          onClick={() => onNavegar?.("categorias")}
        >
          Cursos
        </button>
      </nav>
    </div>
  );
}
