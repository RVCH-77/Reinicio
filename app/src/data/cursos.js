// El catálogo ahora viene de la API (lo que se sube desde el panel).
//
// Truco para el demo: estas variables se exportan con "let" y se llenan una sola vez
// con cargarCatalogo() antes de mostrar la app. Como los imports de ES modules son
// "vivos", todos los archivos que hacen import { VIDEOS } ven los datos ya cargados.
// Si más adelante el catálogo debe actualizarse sin recargar, esto se pasa a un Context.

export let PLANES = []
export let CATEGORIAS = []
export let VIDEOS = []
export let TEXTO_PLANO = []

export async function cargarCatalogo() {
  const res = await fetch('/api/catalogo')
  if (!res.ok) throw new Error('No se pudo cargar el catálogo')
  const datos = await res.json()
  PLANES = Array.isArray(datos.planes) ? datos.planes : []
  CATEGORIAS = Array.isArray(datos.categorias) ? datos.categorias : []
  VIDEOS = Array.isArray(datos.videos) ? datos.videos : []
  TEXTO_PLANO = Array.isArray(datos.textoPlano) ? datos.textoPlano : []
  return {
    planes: PLANES,
    categorias: CATEGORIAS,
    videos: VIDEOS,
    textoPlano: TEXTO_PLANO,
  }
}