// Arma el enlace de descarga de un PDF subido desde el panel.
export function urlDescarga(origen) {
  if (!origen) return null;
  const limpio = origen.replace(/^https?:\/\/[^/]+/, "");
  const partes = limpio.split("/uploads/");
  if (partes.length < 2) return origen;
  return `/api/descargas/${partes[1]}`;
}
