import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import Modal from "./Modal";
import { iniciarSesionSuscriptor } from "../services/pagos";

export default function LoginModal({ onCerrar, onExito }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [verPassword, setVerPassword] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const enviar = async (ev) => {
    ev.preventDefault();
    setError("");

    if (!correo.trim() || !/^\S+@\S+\.\S+$/.test(correo.trim())) {
      setError("Escribe tu correo electrónico registrado.");
      return;
    }
    if (!password) {
      setError("Escribe tu contraseña.");
      return;
    }

    setCargando(true);
    try {
      const datos = await iniciarSesionSuscriptor(correo, password);
      onExito(datos);
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <Modal
      titulo="Iniciar sesión"
      onCerrar={cargando ? () => {} : onCerrar}
      ancho={440}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          padding: "10px 12px",
          marginBottom: "16px",
          borderRadius: "10px",
          background: "rgba(34, 197, 94, 0.08)",
          border: "1px solid rgba(34, 197, 94, 0.25)",
          color: "#bbf7d0",
          fontSize: "0.88rem",
        }}
      >
        <Lock size={17} color="#22c55e" aria-hidden="true" />
        <span>Accede a tu cuenta y continúa con los módulos de tu plan.</span>
      </div>

      <form className="checkout" onSubmit={enviar} noValidate>
        <label className="campo">
          <span className="campo__etiqueta">Correo</span>
          <input
            type="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            disabled={cargando}
            style={{
              background: "#121514",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              color: "#f9fafb",
              borderRadius: "10px",
              padding: "11px 13px",
            }}
          />
        </label>

        <label className="campo">
          <span className="campo__etiqueta">Contraseña</span>
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
            }}
          >
            <input
              type={verPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={cargando}
              style={{
                width: "100%",
                background: "#121514",
                border: "1px solid rgba(255, 255, 255, 0.14)",
                color: "#f9fafb",
                borderRadius: "10px",
                padding: "11px 42px 11px 13px",
              }}
            />
            <button
              type="button"
              onClick={() => setVerPassword((v) => !v)}
              disabled={cargando}
              aria-label={
                verPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
              style={{
                position: "absolute",
                right: "10px",
                background: "transparent",
                border: "none",
                color: "#9ca3af",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                padding: "4px",
              }}
            >
              {verPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>

        {error && (
          <p
            className="checkout__error"
            role="alert"
            style={{
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px solid rgba(239, 68, 68, 0.35)",
              color: "#fca5a5",
              borderRadius: "10px",
              padding: "10px 12px",
              fontSize: "0.88rem",
            }}
          >
            {error}
          </p>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "10px",
            marginTop: "8px",
          }}
        >
          <button
            type="button"
            className="btn"
            onClick={onCerrar}
            disabled={cargando}
            style={{
              background: "#ffffff",
              border: "1px solid #d1d5db",
              color: "#111827",
              fontWeight: 600,
              borderRadius: "10px",
              padding: "10px 16px",
              cursor: "pointer",
            }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn btn--primario"
            disabled={cargando}
            style={{
              background: "#22c55e",
              color: "#052e16",
              fontWeight: 600,
              borderRadius: "10px",
              padding: "10px 18px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
            }}
          >
            {cargando ? (
              <>
                <Loader2 size={17} className="girando" /> Entrando...
              </>
            ) : (
              "Entrar"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
