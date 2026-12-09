import { VIDEOS, TEXTO_PLANO } from './cursos'
import { puedeVer } from '../utils/acceso'

const normalizar = (t = '') =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

// Descripción corta que se muestra en las tarjetas de cada curso / módulo.
const DESCRIPCIONES = {
  mente: 'Gestiona tus emociones y fortalece tu salud mental.',
  cuerpo: 'Cuida tu salud física y aumenta tu energía.',
  finanzas: 'Mejora tu relación con el dinero y construye estabilidad.',
  juridico: 'Conoce tus derechos y toma mejores decisiones.',
  'proyecto de vida': 'Define tus metas, crea un plan y dale dirección a tu vida.',
  yo: 'Conócete, acepta tu historia y potencia tu mejor versión.',
  'todos los cursos': 'Explora todo el catálogo de Reinicio.',
}

export const slugModulo = (nombre) => normalizar(nombre).replace(/\s+/g, '-')

export const descripcionModulo = (nombre) => DESCRIPCIONES[normalizar(nombre)] ?? ''

// ¿El usuario tiene al menos un contenido desbloqueado en este módulo?
export const moduloTieneAcceso = (categoriaId, planUsuario, items = [...VIDEOS, ...TEXTO_PLANO]) =>
  items.some(
    (item) => item.categoria === categoriaId && puedeVer(planUsuario, item.planRequerido)
  )