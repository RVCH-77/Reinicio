// Pagos SIMULADOS con la misma forma que tendría Stripe.
//
// Cuando conectes Stripe de verdad, esta función hará algo así:
//   const res = await fetch('/api/crear-suscripcion', { method: 'POST', body: JSON.stringify({ planId, periodo }) })
//   const { url } = await res.json()   // URL de Stripe Checkout creada en tu backend
//   window.location.href = url
// Los datos de tarjeta NUNCA pasan por tu servidor: los captura Stripe.

const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

export const TARJETA_PRUEBA = '4242 4242 4242 4242'
export const TARJETA_RECHAZADA = '4000 0000 0000 0002'

export async function crearSuscripcion({ planId, periodo, tarjeta }) {
  await esperar(1400)

  const numero = tarjeta.numero.replace(/\s/g, '')
  if (numero === TARJETA_RECHAZADA.replace(/\s/g, '')) {
    throw new Error('La tarjeta fue rechazada. Prueba con ' + TARJETA_PRUEBA + '.')
  }

  return {
    id: 'sub_' + Math.random().toString(36).slice(2, 10),
    planId,
    periodo,
    correo: tarjeta.correo || '',
    nombre: tarjeta.nombre || '',
    ultimos4: numero.slice(-4),
    estado: 'active',
    creada: new Date().toISOString(),
  }
}
