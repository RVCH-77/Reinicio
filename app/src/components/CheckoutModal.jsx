import { useState } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import Modal from './Modal'
import PastillaElegir from './PastillaElegir'
import { crearSuscripcion, TARJETA_PRUEBA, TARJETA_RECHAZADA } from '../services/pagos'
import { formatoMXN, precioDe } from '../utils/acceso'

const formatearTarjeta = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
const formatearVence = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d
}

const sinAccion = () => {}

const leerPerfilGuardado = () => {
  try {
    return JSON.parse(localStorage.getItem('reinicio_perfil') || 'null') || {}
  } catch {
    return {}
  }
}

export default function CheckoutModal({
  plan,
  periodo,
  suscripcionActual = null,
  tienePastilla = false,
  onCerrar,
  onExito,
  onPastilla,
  onCompletarDirecto,
}) {
  const perfilGuardado = leerPerfilGuardado()
  const correoInicial = suscripcionActual?.correo || perfilGuardado.correo || ''
  const nombreInicial = suscripcionActual?.nombre || perfilGuardado.nombre || ''
  const modoSoloPago = Boolean(suscripcionActual && correoInicial.trim() && nombreInicial.trim())

  const [form, setForm] = useState({
    correo: correoInicial,
    nombre: nombreInicial,
    numero: '',
    vence: '',
    cvc: '',
  })
  const [errores, setErrores] = useState({})
  // formulario -> procesando -> pastilla (después de pagar, antes de llevarte al curso)
  const [estado, setEstado] = useState('formulario')
  const [errorPago, setErrorPago] = useState('')

  const precio = precioDe(plan, periodo)

  const cambiar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }))

  const validar = () => {
    const e = {}
    if (!modoSoloPago) {
      if (!/^\S+@\S+\.\S+$/.test(form.correo)) e.correo = 'Escribe un correo válido.'
      if (form.nombre.trim().length < 3) e.nombre = 'Escribe el nombre como aparece en la tarjeta.'
    }
    if (form.numero.replace(/\s/g, '').length !== 16) e.numero = 'La tarjeta debe tener 16 dígitos.'
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.vence)) e.vence = 'Usa el formato MM/AA.'
    if (!/^\d{3,4}$/.test(form.cvc)) e.cvc = '3 o 4 dígitos.'
    return e
  }

  const pagar = async (ev) => {
    ev.preventDefault()
    const e = validar()
    setErrores(e)
    setErrorPago('')
    if (Object.keys(e).length) return

    setEstado('procesando')
    try {
      const sub = await crearSuscripcion({ planId: plan.id, periodo, tarjeta: form })
      onExito(sub)
      if (tienePastilla && onCompletarDirecto) {
        onCompletarDirecto(sub)
      } else {
        setEstado('pastilla')
      }
    } catch (err) {
      setErrorPago(err.message)
      setEstado('formulario')
    }
  }

  if (estado === 'pastilla') {
    // Ya se pagó: no se puede cerrar hasta elegir, porque la elección lleva al curso.
    return (
      <Modal titulo="Pago aprobado" onCerrar={sinAccion} ancho={640}>
        <div className="checkout__aprobado">
          <CheckCircle2 size={28} strokeWidth={1.8} aria-hidden="true" />
          <p>
            Ya tienes el <strong>{plan.nombre}</strong> con pago {periodo}. Todos sus cursos están desbloqueados.
            Un último paso: elige tu camino.
          </p>
        </div>
        <PastillaElegir onElegir={onPastilla} />
      </Modal>
    )
  }

  const procesando = estado === 'procesando'

  const tituloModal = modoSoloPago ? `Agregar curso (${plan.nombre})` : `Suscribirme al ${plan.nombre}`

  return (
    <Modal titulo={tituloModal} onCerrar={procesando ? sinAccion : onCerrar}>
      <div className="checkout__resumen">
        <span>{plan.nombre}, pago {periodo}</span>
        <strong>{formatoMXN(precio)} MXN</strong>
      </div>

      <form className="checkout" onSubmit={pagar} noValidate>
        {modoSoloPago ? (
          <p className="checkout__nota" style={{ textAlign: 'left', margin: 0 }}>
            Cuenta: <strong>{form.nombre}</strong> ({form.correo}). Ingresa tu método de pago para completar.
          </p>
        ) : (
          <>
            <Campo etiqueta="Correo" error={errores.correo}>
              <input type="email" autoComplete="email" value={form.correo} onChange={(e) => cambiar('correo', e.target.value)} disabled={procesando} />
            </Campo>

            <Campo etiqueta="Nombre en la tarjeta" error={errores.nombre}>
              <input autoComplete="cc-name" value={form.nombre} onChange={(e) => cambiar('nombre', e.target.value)} disabled={procesando} />
            </Campo>
          </>
        )}

        <Campo etiqueta="Número de tarjeta" error={errores.numero}>
          <input inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000"
            value={form.numero} onChange={(e) => cambiar('numero', formatearTarjeta(e.target.value))} disabled={procesando} />
        </Campo>

        <div className="checkout__fila">
          <Campo etiqueta="Vence" error={errores.vence}>
            <input inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA"
              value={form.vence} onChange={(e) => cambiar('vence', formatearVence(e.target.value))} disabled={procesando} />
          </Campo>
          <Campo etiqueta="CVC" error={errores.cvc}>
            <input inputMode="numeric" autoComplete="cc-csc" placeholder="123"
              value={form.cvc} onChange={(e) => cambiar('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))} disabled={procesando} />
          </Campo>
        </div>

        {errorPago && <p className="checkout__error" role="alert">{errorPago}</p>}

        <button type="submit" className="btn btn--primario btn--ancho" disabled={procesando}>
          {procesando ? <><Loader2 size={18} className="girando" /> Procesando pago</> : `Pagar ${formatoMXN(precio)} MXN`}
        </button>

        <p className="checkout__nota">
          Modo de prueba: usa {TARJETA_PRUEBA} para un pago aprobado o {TARJETA_RECHAZADA} para ver un rechazo. No se cobra nada.
        </p>
      </form>
    </Modal>
  )
}

function Campo({ etiqueta, error, children }) {
  return (
    <label className={'campo' + (error ? ' campo--error' : '')}>
      <span className="campo__etiqueta">{etiqueta}</span>
      {children}
      {error && <span className="campo__mensaje">{error}</span>}
    </label>
  )
}
