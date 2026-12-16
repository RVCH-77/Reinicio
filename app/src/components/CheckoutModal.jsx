import { useState } from "react";
import { CheckCircle2, Loader2, ArrowRight, Check, Lock } from "lucide-react";
import Modal from "./Modal";
import PastillaElegir from "./PastillaElegir";
import {
  crearSuscripcionOpenpay,
  verificarCuentaExistente,
} from "../services/pagos";
import { formatoMXN, precioDe, limiteModulos } from "../utils/acceso";
import { MOTIVOS_ESTAR_AQUI, REDES, OTROS_CANALES } from "../data/registro";
import { CATEGORIAS } from "../data/cursos";

const MENSAJE_CUENTA_EXISTENTE =
  "Ya existe una cuenta registrada con este correo electrónico.";

const OPCIONES_DEDICACION = [
  "Soy empleado",
  "Soy empresario",
  "Tengo negocio propio",
];

const formatearTarjeta = (v) =>
  v
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();

const formatearVence = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
};

const sinAccion = () => {};

const REGISTRO_INICIAL = {
  nombre: "",
  edad: "",
  ciudad: "",
  password: "",
  correo: "",
  whatsapp: "",
  motivo: "",
  comoSeEntero: "",
  dedicacion: "",
};

export default function CheckoutModal({
  plan,
  periodo,
  moduloInicial = "",
  onCerrar,
  onExito,
  onPastilla,
}) {
  const [registro, setRegistro] = useState(REGISTRO_INICIAL);
  const [tarjeta, setTarjeta] = useState({
    nombre: "",
    numero: "",
    vence: "",
    cvc: "",
  });

  // Módulos que desbloquea el plan: 1 (individual), 3 (intermedio) o todos (completo).
  const total = CATEGORIAS.length;
  const limite = Math.min(limiteModulos(plan), total);
  const esCompleto = limite >= total;
  const [modulosElegidos, setModulosElegidos] = useState(() => {
    if (limite >= total) return CATEGORIAS.map((c) => c.id);
    if (moduloInicial) return [moduloInicial];
    return limite === 1 ? [CATEGORIAS[0]?.id ?? ""] : [];
  });
  const moduloElegido = modulosElegidos[0] ?? "";
  const [errores, setErrores] = useState({});
  const [cuentaDuplicada, setCuentaDuplicada] = useState(false);
  const [estado, setEstado] = useState("registro");
  const [errorPago, setErrorPago] = useState("");
  const [verificandoCuenta, setVerificandoCuenta] = useState(false);

  const precio = precioDe(plan, periodo);

  const cambiarReg = (campo, valor) => {
    if (campo === "correo") {
      setCuentaDuplicada(false);
    }
    setErrores((prev) => ({ ...prev, [campo]: undefined }));
    setRegistro((f) => ({ ...f, [campo]: valor }));
  };
  const cambiarTar = (campo, valor) => {
    setErrores((prev) => ({ ...prev, [campo]: undefined }));
    setTarjeta((f) => ({ ...f, [campo]: valor }));
  };

  const validarRegistro = () => {
    const e = {};
    if (registro.nombre.trim().length < 3)
      e.nombre = "Escribe tu nombre completo.";
    const edad = Number(registro.edad);
    if (!Number.isInteger(edad) || edad < 1 || edad > 120)
      e.edad = "Escribe tu edad.";
    if (registro.ciudad.trim().length < 2) e.ciudad = "Escribe tu ciudad.";
    if (registro.password.length < 8) e.password = "Mínimo 8 caracteres.";
    if (!/^\S+@\S+\.\S+$/.test(registro.correo))
      e.correo = "Escribe un correo válido.";
    if (registro.whatsapp.replace(/\D/g, "").length < 10)
      e.whatsapp = "Escribe tu número a 10 dígitos.";
    if (!registro.motivo) e.motivo = "Elige una opción.";
    if (!registro.comoSeEntero) e.comoSeEntero = "Elige una opción.";
    return e;
  };

  const comprobarSiExiste = async ({ correo, whatsapp }) => {
    const correoValido = /^\S+@\S+\.\S+$/.test(String(correo || "").trim());
    const telLimpio = String(whatsapp || "").replace(/\D/g, "");
    if (!correoValido && telLimpio.length < 10) {
      return { existe: false };
    }
    const res = await verificarCuentaExistente({
      correo: correoValido ? correo.trim().toLowerCase() : "",
      whatsapp: telLimpio.length >= 10 ? telLimpio : "",
    });
    return res;
  };

  const manejarBlurCorreo = async () => {
    const correoLimpio = registro.correo.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(correoLimpio)) return;

    setVerificandoCuenta(true);
    try {
      const data = await comprobarSiExiste({ correo: correoLimpio });
      if (data?.existe) {
        setCuentaDuplicada(true);
        setErrores((prev) => ({
          ...prev,
          correo: MENSAJE_CUENTA_EXISTENTE,
        }));
      } else {
        setCuentaDuplicada(false);
      }
    } catch {
      // Si falla la red en onBlur, se reintenta al pulsar Continuar al pago
    } finally {
      setVerificandoCuenta(false);
    }
  };

  const validarTarjeta = () => {
    const e = {};
    if (modulosElegidos.length < 1 || modulosElegidos.length !== limite) {
      e.modulo =
        limite === 1
          ? "Elige el módulo que vas a desbloquear."
          : `Elige ${limite} módulos (llevas ${modulosElegidos.length}).`;
    }
    if (tarjeta.nombre.trim().length < 3)
      e.tNombre = "Escribe el nombre como aparece en la tarjeta.";
    if (tarjeta.numero.replace(/\s/g, "").length !== 16)
      e.numero = "La tarjeta debe tener 16 dígitos.";
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(tarjeta.vence))
      e.vence = "Usa el formato MM/AA.";
    if (!/^\d{3,4}$/.test(tarjeta.cvc)) e.cvc = "3 o 4 dígitos.";
    return e;
  };

  const continuar = async (ev) => {
    ev.preventDefault();
    const e = validarRegistro();
    setErrores(e);
    if (Object.keys(e).length) return;

    setVerificandoCuenta(true);
    try {
      const data = await comprobarSiExiste({
        correo: registro.correo,
        whatsapp: registro.whatsapp,
      });
      if (data?.existe) {
        setCuentaDuplicada(true);
        setErrores((prev) => ({
          ...prev,
          correo: data?.error || MENSAJE_CUENTA_EXISTENTE,
        }));
        return;
      }
      setCuentaDuplicada(false);
      setTarjeta((t) => ({ ...t, nombre: t.nombre || registro.nombre }));
      setEstado("pago");
    } catch (err) {
      setCuentaDuplicada(true);
      setErrores((prev) => ({
        ...prev,
        correo: err.message || "No se pudo verificar si ya existe la cuenta.",
      }));
    } finally {
      setVerificandoCuenta(false);
    }
  };

  const guardarPerfil = () => {
    const { password, ...perfil } = registro; // eslint-disable-line no-unused-vars
    try {
      const previo = JSON.parse(
        localStorage.getItem("reinicio_perfil") || "{}",
      );
      localStorage.setItem(
        "reinicio_perfil",
        JSON.stringify({ ...previo, ...perfil }),
      );
    } catch {
      // sin almacenamiento disponible: se ignora
    }
  };

  const pagar = async (ev) => {
    ev.preventDefault();
    const e = validarTarjeta();
    setErrores(e);
    setErrorPago("");
    if (Object.keys(e).length) return;

    setEstado("procesando");
    try {
      const sub = await crearSuscripcionOpenpay({
        planId: plan.id,
        periodo,
        moduloId: moduloElegido,
        modulosIds: modulosElegidos,
        datosUsuario: {
          nombre: registro.nombre.trim(),
          edad: Number(registro.edad),
          ciudad: registro.ciudad.trim(),
          correo: registro.correo.trim().toLowerCase(),
          password: registro.password,
          whatsapp: registro.whatsapp.trim(),
          motivo: registro.motivo,
          canal_origen: registro.comoSeEntero,
          ocupacion: registro.dedicacion.trim() || null,
        },
        tarjeta,
      });
      guardarPerfil();
      onExito({
        ...sub,
        planId: plan.id,
        plan,
        periodo,
        moduloId: moduloElegido,
        modulosComprados: modulosElegidos,
      });
      setEstado("pastilla");
    } catch (err) {
      setErrorPago(err.message);
      setEstado("pago");
    }
  };

  if (estado === "pastilla") {
    const nombres = modulosElegidos.map(
      (id) => CATEGORIAS.find((c) => c.id === id)?.nombre || id,
    );
    const lista =
      nombres.length > 1
        ? `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`
        : nombres[0];
    const textoModulos = esCompleto
      ? "Todos los módulos están desbloqueados."
      : limite === 1
        ? `Tienes habilitado el módulo ${lista}.`
        : `Tienes acceso a los ${nombres.length} módulos que elegiste: ${lista}.`;

    return (
      <Modal titulo="Pago aprobado" onCerrar={sinAccion} ancho={780}>
        <div className="checkout__aprobado">
          <CheckCircle2 size={28} strokeWidth={1.8} aria-hidden="true" />
          <p>
            Ya tienes el <strong>{plan.nombre}</strong> con pago {periodo}.{" "}
            {textoModulos} Un último paso: elige tu camino.
          </p>
        </div>
        <PastillaElegir onElegir={onPastilla} />
      </Modal>
    );
  }

  const procesando = estado === "procesando";
  const enRegistro = estado === "registro";

  return (
    <Modal
      titulo={`Suscribirme al ${plan.nombre}`}
      onCerrar={procesando ? sinAccion : onCerrar}
      ancho={enRegistro ? 600 : 520}
    >
      <div className="checkout__resumen">
        <span>
          {plan.nombre}, pago {periodo}
        </span>
        <strong>{formatoMXN(precio)} MXN</strong>
      </div>

      <p className="checkout__paso">
        {enRegistro ? "Paso 1 de 2: tus datos" : "Paso 2 de 2: pago"}
      </p>

      {enRegistro ? (
        <form
          className="checkout"
          style={{ colorScheme: "dark" }}
          onSubmit={continuar}
          noValidate
        >
          {cuentaDuplicada && errores.correo && (
            <div className="checkout__error" role="alert">
              {errores.correo}
            </div>
          )}

          <Campo etiqueta="Nombre" error={errores.nombre}>
            <input
              autoComplete="name"
              value={registro.nombre}
              onChange={(e) => cambiarReg("nombre", e.target.value)}
            />
          </Campo>

          <div className="checkout__fila">
            <Campo etiqueta="Edad" error={errores.edad}>
              <input
                inputMode="numeric"
                autoComplete="off"
                value={registro.edad}
                onChange={(e) =>
                  cambiarReg(
                    "edad",
                    e.target.value.replace(/\D/g, "").slice(0, 3),
                  )
                }
              />
            </Campo>
            <Campo etiqueta="Ciudad" error={errores.ciudad}>
              <input
                autoComplete="off"
                value={registro.ciudad}
                onChange={(e) => cambiarReg("ciudad", e.target.value)}
              />
            </Campo>
          </div>

          <div className="checkout__fila">
            <Campo
              etiqueta="Correo electrónico"
              error={cuentaDuplicada ? undefined : errores.correo}
              marcarError={Boolean(errores.correo)}
            >
              <input
                type="email"
                autoComplete="email"
                value={registro.correo}
                onChange={(e) => cambiarReg("correo", e.target.value)}
                onBlur={manejarBlurCorreo}
              />
            </Campo>
            <Campo etiqueta="Contraseña" error={errores.password}>
              <input
                type="password"
                autoComplete="new-password"
                value={registro.password}
                onChange={(e) => cambiarReg("password", e.target.value)}
              />
            </Campo>
          </div>

          <Campo etiqueta="WhatsApp" error={errores.whatsapp}>
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={registro.whatsapp}
              onChange={(e) => cambiarReg("whatsapp", e.target.value)}
            />
          </Campo>

          <Campo etiqueta="¿Por qué estás aquí?" error={errores.motivo}>
            <select
              value={registro.motivo}
              onChange={(e) => cambiarReg("motivo", e.target.value)}
            >
              <option value="">Elige una opción</option>
              {MOTIVOS_ESTAR_AQUI.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </Campo>

          <Campo
            etiqueta="¿Cómo te enteraste de nosotros?"
            error={errores.comoSeEntero}
          >
            <select
              value={registro.comoSeEntero}
              onChange={(e) => cambiarReg("comoSeEntero", e.target.value)}
            >
              <option value="">Elige una opción</option>
              <optgroup label="Redes">
                {REDES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </optgroup>
              {OTROS_CANALES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Campo>

          <Campo etiqueta="¿A qué te dedicas? (opcional)">
            <select
              value={registro.dedicacion}
              onChange={(e) => cambiarReg("dedicacion", e.target.value)}
            >
              <option value="">Elige una opción</option>
              {OPCIONES_DEDICACION.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
          </Campo>

          <button
            type="submit"
            className="btn btn--primario btn--ancho"
            disabled={verificandoCuenta}
          >
            {verificandoCuenta ? (
              <>
                <Loader2 size={18} className="girando" /> Verificando cuenta...
              </>
            ) : (
              <>
                Continuar al pago <ArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      ) : (
        <form className="checkout" onSubmit={pagar} noValidate>
          {esCompleto ? (
            <p className="checkout__modulos-info">
              <Check size={16} aria-hidden="true" /> Este plan desbloquea los{" "}
              {total} módulos automáticamente.
            </p>
          ) : limite === 1 ? (
            <Campo etiqueta="Módulo a desbloquear" error={errores.modulo}>
              <select
                value={moduloElegido}
                onChange={(e) => setModulosElegidos([e.target.value])}
                disabled={procesando}
              >
                {CATEGORIAS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </Campo>
          ) : (
            <fieldset
              className={
                "checkout__modulos" + (errores.modulo ? " campo--error" : "")
              }
              disabled={procesando}
            >
              <legend className="campo__etiqueta">
                Elige tus {limite} módulos ({modulosElegidos.length} de {limite}
                )
              </legend>
              <div className="checkout__modulos-lista">
                {CATEGORIAS.map((c) => {
                  const activo = modulosElegidos.includes(c.id);
                  const lleno = !activo && modulosElegidos.length >= limite;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="checkbox"
                      aria-checked={activo}
                      disabled={lleno}
                      className={
                        "checkout__modulo" +
                        (activo ? " checkout__modulo--activo" : "")
                      }
                      onClick={() => {
                        setErrores((er) => ({ ...er, modulo: undefined }));
                        setModulosElegidos((prev) =>
                          prev.includes(c.id)
                            ? prev.filter((x) => x !== c.id)
                            : [...prev, c.id],
                        );
                      }}
                    >
                      {activo && <Check size={14} aria-hidden="true" />}{" "}
                      {c.nombre}
                    </button>
                  );
                })}
              </div>
              {errores.modulo && (
                <span className="campo__mensaje">{errores.modulo}</span>
              )}
            </fieldset>
          )}

          <Campo etiqueta="Nombre en la tarjeta" error={errores.tNombre}>
            <input
              autoComplete="cc-name"
              value={tarjeta.nombre}
              onChange={(e) => cambiarTar("nombre", e.target.value)}
              disabled={procesando}
            />
          </Campo>

          <Campo etiqueta="Número de tarjeta" error={errores.numero}>
            <input
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="0000 0000 0000 0000"
              value={tarjeta.numero}
              onChange={(e) =>
                cambiarTar("numero", formatearTarjeta(e.target.value))
              }
              disabled={procesando}
            />
          </Campo>

          <div className="checkout__fila">
            <Campo etiqueta="Vence" error={errores.vence}>
              <input
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM/AA"
                value={tarjeta.vence}
                onChange={(e) =>
                  cambiarTar("vence", formatearVence(e.target.value))
                }
                disabled={procesando}
              />
            </Campo>
            <Campo etiqueta="CVC" error={errores.cvc}>
              <input
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder="123"
                value={tarjeta.cvc}
                onChange={(e) =>
                  cambiarTar(
                    "cvc",
                    e.target.value.replace(/\D/g, "").slice(0, 4),
                  )
                }
                disabled={procesando}
              />
            </Campo>
          </div>

          {errorPago && (
            <p className="checkout__error" role="alert">
              {errorPago}
            </p>
          )}

          <button
            type="submit"
            className="btn btn--primario btn--ancho"
            disabled={procesando}
          >
            {procesando ? (
              <>
                <Loader2 size={18} className="girando" /> Procesando pago con
                Openpay...
              </>
            ) : (
              `Pagar ${formatoMXN(precio)} MXN`
            )}
          </button>

          {!procesando && (
            <button
              type="button"
              className="btn btn--ancho"
              style={{ color: "#111827" }}
              onClick={() => {
                setErrores({});
                setErrorPago("");
                setEstado("registro");
              }}
            >
              Volver a mis datos
            </button>
          )}

          <p
            className="checkout__nota"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
            }}
          >
            <Lock size={13} aria-hidden="true" />
            Pago cifrado y procesado de forma segura por Openpay by BBVA.
          </p>
        </form>
      )}
    </Modal>
  );
}

function Campo({ etiqueta, error, marcarError = false, children }) {
  const tieneError = Boolean(error) || marcarError;
  return (
    <label className={"campo" + (tieneError ? " campo--error" : "")}>
      <span className="campo__etiqueta">{etiqueta}</span>
      {children}
      {error && <span className="campo__mensaje">{error}</span>}
    </label>
  );
}
