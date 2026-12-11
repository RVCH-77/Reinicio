import { useCallback, useEffect, useState } from "react";
import Topbar from "./components/Topbar";
import Toast from "./components/Toast";
import Login from "./pages/Login";
import Videos from "./pages/Videos";
import DocumentoEstado from "./pages/documentoEstado";
import { sesion } from "./services/api";

export default function App() {
  const [usuario, setUsuario] = useState(sesion.usuario);
  const [vista, setVista] = useState("videos"); // 'videos' | 'documento-estado'
  const [avisoLogin, setAvisoLogin] = useState("");
  const [aviso, setAviso] = useState(null); // { texto, tipo }

  useEffect(() => {
    sesion.alExpirar(() => {
      setAvisoLogin("Tu sesión expiró, vuelve a entrar.");
      setUsuario(null);
    });
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3200);
    return () => clearTimeout(t);
  }, [aviso]);

  const avisar = useCallback(
    (texto, tipo = "ok") => setAviso({ texto, tipo }),
    [],
  );

  const cerrarSesion = () => {
    sesion.cerrar();
    setAvisoLogin("");
    setUsuario(null);
  };

  if (!usuario) {
    return (
      <Login
        aviso={avisoLogin}
        onEntrar={(u) => {
          setAvisoLogin("");
          setUsuario(u);
        }}
      />
    );
  }

  return (
    <div className="panel">
      <Topbar
        usuario={usuario}
        vista={vista}
        onCambiarVista={setVista}
        onCerrarSesion={cerrarSesion}
      />
      <main className="panel__contenido">
        {vista === "videos" && <Videos avisar={avisar} />}
        {vista === "documento-estado" && <DocumentoEstado avisar={avisar} />}
      </main>
      <Toast aviso={aviso} />
    </div>
  );
}
