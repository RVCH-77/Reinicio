export default function NavBar({ pagina }) {
  return (
    <div className="nav-contenedor">
      <nav className="nav" aria-label="Secciones">
        <span
          className={
            "nav__item" + (pagina === "categorias" ? " nav__item--activo" : "")
          }
          style={{ cursor: "default" }}
        >
          Cursos
        </span>
      </nav>
    </div>
  );
}
