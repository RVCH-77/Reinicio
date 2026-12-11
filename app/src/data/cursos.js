// El catálogo ahora viene de la API (lo que se sube desde el panel).
//
// Truco para el demo: estas variables se exportan con "let" y se llenan una sola vez
// con cargarCatalogo() antes de mostrar la app. Como los imports de ES modules son
// "vivos", todos los archivos que hacen import { VIDEOS } ven los datos ya cargados.
// Si más adelante el catálogo debe actualizarse sin recargar, esto se pasa a un Context.

export let PLANES = [];
export let CATEGORIAS = [];
export let VIDEOS = [];
export let TEXTO_PLANO = [];

export async function cargarCatalogo() {
  try {
    const res = await fetch("/api/catalogo");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const datos = await res.json();
    PLANES = datos.planes ?? [];
    CATEGORIAS = datos.categorias ?? [];
    VIDEOS = datos.videos ?? [];
    TEXTO_PLANO = datos.textoPlano ?? [];
  } catch (err) {
    console.warn("No se pudo cargar /api/catalogo:", err);
    PLANES = [];
    CATEGORIAS = [];
    VIDEOS = [];
    TEXTO_PLANO = [];
  }
}
