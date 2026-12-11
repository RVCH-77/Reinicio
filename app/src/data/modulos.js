import { moduloDesbloqueado } from "../utils/acceso";

const normalizar = (t = "") =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Descripción corta que se muestra en las tarjetas de cada curso / módulo.
const DESCRIPCIONES = {
  mente: "Gestiona tus emociones y fortalece tu salud mental.",
  cuerpo: "Cuida tu salud física y aumenta tu energía.",
  finanzas: "Mejora tu relación con el dinero y construye estabilidad.",
  juridico: "Conoce tus derechos y toma mejores decisiones.",
  "proyecto de vida":
    "Define tus metas, crea un plan y dale dirección a tu vida.",
  yo: "Conócete, acepta tu historia y potencia tu mejor versión.",
  "todos los cursos": "Explora todo el catálogo de Reinicio.",
  "banco de ayuda":
    "Comparte ideas y recibe apoyo y mentoría de otros hombres.",
};

export const slugModulo = (nombre) => normalizar(nombre).replace(/\s+/g, "-");

export const descripcionModulo = (nombre) =>
  DESCRIPCIONES[normalizar(nombre)] ?? "";

// Solo se considera desbloqueado el módulo incluido en los módulos comprados del usuario
export const moduloTieneAcceso = (
  categoriaId,
  modulosComprados = [],
  planUsuario = null,
) => moduloDesbloqueado(categoriaId, modulosComprados, planUsuario);

// Categorías con las que arranca cada módulo (el cliente irá agregando las demás).
// Además de estas, salen las que traigan los videos en el campo "subcategoria".
const SUBCATEGORIAS_INICIALES = {
  "proyecto de vida": ["Tus hijos", "Los 4 acuerdos", "Nuevas parejas"],
};

export const subcategoriasIniciales = (nombreModulo) =>
  SUBCATEGORIAS_INICIALES[normalizar(nombreModulo)] ?? [];
