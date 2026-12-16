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
  juridico: [
    'Aspectos legales y código penal',
    'Aspectos civiles y código civil',
    'Elegir un buen abogado',
    'Ley de igualdad hombres',
    'Proteger tus bienes y legado a tus hijos',
  ],
  cuerpo: [
    'Salud física',
    'Sexualidad',
  ],
  mente: [
    'Salud mental',
    'Mindfulness',
    'Guerra mental',
    'Pensamiento estoico',
    '5 Paradojas Psicológicas de la Naturaleza Humana',
    'Trucos de psicología',
  ],
  finanzas: [
    'Consejos para tu economía',
    '¿Estancado en ingresos, negocios o ideas para crecer?',
  ],
  'proyecto de vida': [
    'Nueva pareja consideraciones',
    'Los 4 acuerdos en el amor',
    'Tus hijos',
  ],
  yo: [
    'Recuperar tu masculinidad / hombre de alto valor',
    'Entender o comprender mejor a una mujer o a tu pareja',
    'Disfrutar lo que haces / tu vida, tiempo para ti',
    'Consejos / consideraciones',
    'Interacción femenina',
    'Espacio físico',
    'Hacks para evocar emociones, actitud o lo que proyectas',
    'Cuando sientas inseguridad o dudes de ti',
    '10 aspectos sobre la sexualidad femenina',
  ],
}

export const subcategoriasIniciales = (nombreModulo) =>
  SUBCATEGORIAS_INICIALES[normalizar(nombreModulo)] ?? [];
