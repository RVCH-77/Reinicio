// Convierte filas de MySQL a la forma que ya usa la app Reinicio, así el frontend casi no tuvo que cambiar.

const DIAS_NUEVO = 14;

const normalizarRutaUpload = (archivo, carpeta) => {
  if (!archivo || typeof archivo !== "string") return null;
  const limpia = archivo.trim().replace(/^\/+/, "");
  if (!limpia) return null;

  if (
    /^https?:\/\//i.test(limpia) ||
    limpia.startsWith("data:") ||
    limpia.startsWith("blob:")
  ) {
    return limpia;
  }

  if (limpia.startsWith("uploads/")) {
    return `/${limpia}`;
  }

  if (limpia.startsWith(`${carpeta}/`)) {
    return `/uploads/${limpia}`;
  }
  return `/uploads/${carpeta}/${limpia}`;
};

export const urlVideo = (archivo) => normalizarRutaUpload(archivo, "videos");
export const urlMiniatura = (archivo) =>
  normalizarRutaUpload(archivo, "miniaturas");
export const urlDocumentacion = (archivo) =>
  normalizarRutaUpload(archivo, "documentacion");

export const textoDuracion = (seg) =>
  `${Math.max(1, Math.round((seg || 0) / 60))} min`;

export const esNuevo = (fecha) =>
  !!fecha &&
  Date.now() - new Date(fecha).getTime() < DIAS_NUEVO * 24 * 60 * 60 * 1000;

export const planParaApp = (p) => ({
  id: p.clave,
  nombre: p.nombre,
  corto: p.nombre.replace(/^Plan\s+/i, "").toLowerCase(),
  nivel: p.nivel,
  precioMensual: Number(p.precio_mensual),
  precioAnual: Number(p.precio_anual),
  maxModulos: p.max_modulos ? Number(p.max_modulos) : null,
  beneficios: p.beneficios
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean),
});

export const categoriaParaApp = (c) => ({ id: c.slug, nombre: c.nombre });

export const videoParaApp = (v) => ({
  id: v.id,
  titulo: v.titulo,
  descripcion: v.descripcion,
  categoria: v.categoria_slug,
  planRequerido: v.plan_clave,
  duracion: textoDuracion(v.duracion_seg),
  nuevo: esNuevo(v.publicado_en),
  subcategoria: v.subcategoria || null,
  destacado: !!v.destacado,
  fechaPublicacion: v.publicado_en,
  videoUrl: urlVideo(v.archivo),
  miniaturaUrl: urlMiniatura(v.miniatura),
});

export const videoParaPanel = (v) => ({
  id: v.id,
  titulo: v.titulo,
  descripcion: v.descripcion,
  categoriaId: v.categoria_id,
  categoria: v.categoria_nombre,
  planId: v.plan_id,
  plan: v.plan_nombre,
  planNivel: v.plan_nivel,
  duracionSeg: v.duracion_seg,
  duracion: textoDuracion(v.duracion_seg),
  publicado: !!v.publicado,
  publicadoEn: v.publicado_en,
  creadoEn: v.creado_en,
  subcategoria: v.subcategoria || "",
  destacado: !!v.destacado,
  videoUrl: urlVideo(v.archivo),
  miniaturaUrl: urlMiniatura(v.miniatura),
});

export const textoPlanoParaApp = (tp) => ({
  id: tp.id,
  titulo: tp.titulo,
  descripcion: tp.descripcion,
  categoria: tp.categoria_slug,
  subcategoria: tp.subcategoria || null,
  planRequerido: tp.plan_clave,
  orden: tp.orden,
  estado: tp.estado || null,
  nuevo: esNuevo(tp.publicado_en),
  videoUrl: urlVideo(tp.video),
  imagenUrl: urlDocumentacion(tp.imagen),
  pdfUrl: urlDocumentacion(tp.pdf),
});

export const textoPlanoParaPanel = (tp) => ({
  id: tp.id,
  titulo: tp.titulo,
  descripcion: tp.descripcion,
  categoriaId: tp.categoria_id,
  categoria: tp.categoria_nombre,
  subcategoria: tp.subcategoria || "",
  planId: tp.plan_id,
  plan: tp.plan_nombre,
  planNivel: tp.plan_nivel,
  orden: tp.orden,
  publicado: !!tp.publicado,
  publicadoEn: tp.publicado_en,
  creadoEn: tp.creado_en,
  videoUrl: urlVideo(tp.video),
  imagenUrl: urlDocumentacion(tp.imagen),
  pdfUrl: urlDocumentacion(tp.pdf),
});
