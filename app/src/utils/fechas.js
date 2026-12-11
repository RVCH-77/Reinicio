// Fecha de publicación de un video o recurso. El nombre del campo depende de cómo la entregue la API,
// así que se prueban los más comunes.
const CAMPOS = [
  "fechaPublicacion",
  "fecha_publicacion",
  "publicadoEn",
  "publicado_en",
  "fecha",
  "creadoEn",
  "creado_en",
  "createdAt",
  "created_at",
];

export const formatoFecha = (item) => {
  for (const campo of CAMPOS) {
    const valor = item?.[campo];
    if (!valor) continue;
    const d = new Date(valor);
    if (!Number.isNaN(d.getTime())) {
      return new Intl.DateTimeFormat("es-MX", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(d);
    }
    if (typeof valor === "string") return valor;
  }
  return "";
};
