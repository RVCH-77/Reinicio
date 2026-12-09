import { PLANES, CATEGORIAS } from '../data/cursos'

export const buscarPlan = (id) => PLANES.find((p) => p.id === id)

// Nivel 0 = sin plan
export const nivelDe = (planId) => buscarPlan(planId)?.nivel ?? 0

// ¿El plan del usuario alcanza para ver este video?
export const puedeVer = (planUsuario, planRequerido) => nivelDe(planUsuario) >= nivelDe(planRequerido)

export const etiquetaAcceso = () => ''

export const nombreCategoria = (id) => CATEGORIAS.find((c) => c.id === id)?.nombre ?? ''

export const formatoMXN = (n) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n)

export const precioDe = (plan, periodo) => (periodo === 'anual' ? plan.precioAnual : plan.precioMensual)
