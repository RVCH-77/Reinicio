import { useState } from "react";
import { Power, Loader2, Eye, EyeOff } from "lucide-react";
import { iniciarSesion } from "../services/api";

export default function Login({ onEntrar, aviso }) {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [verPassword, setVerPassword] = useState(false);
  const [error, setError] = useState("");
  const [entrando, setEntrando] = useState(false);

  const entrar = async (e) => {
    e.preventDefault();
    if (!usuario.trim() || !password) {
      setError("Escribe tu usuario y contraseña.");
      return;
    }
    setError("");
    setEntrando(true);
    try {
      const datos = await iniciarSesion(usuario.trim(), password);
      onEntrar(datos.usuario);
    } catch (err) {
      setError(err.message);
      setEntrando(false);
    }
  };

  return (
    <main className="login">
      <form className="login__tarjeta" onSubmit={entrar} noValidate>
        <Power
          size={40}
          strokeWidth={2.6}
          className="login__logo"
          aria-hidden="true"
        />
        <h1>Panel de Reinicio</h1>
        <p className="login__sub">Entra para administrar los cursos.</p>

        {aviso && <p className="login__aviso">{aviso}</p>}

        <label className="campo">
          <span className="campo__etiqueta">Usuario</span>
          <input
            autoComplete="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            disabled={entrando}
            autoFocus
          />
        </label>

        <label className="campo">
          <span className="campo__etiqueta">Contraseña</span>
          <div className="campo__con-boton">
            <input
              type={verPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={entrando}
            />
            <button
              type="button"
              className="campo__boton"
              onClick={() => setVerPassword((v) => !v)}
              aria-label={
                verPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
            >
              {verPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>

        {error && (
          <p className="aviso-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn btn--primario btn--ancho"
          disabled={entrando}
        >
          {entrando ? (
            <>
              <Loader2 size={17} className="girando" /> Entrando
            </>
          ) : (
            "Entrar"
          )}
        </button>
      </form>
    </main>
  );
}
