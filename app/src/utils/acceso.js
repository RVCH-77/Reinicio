import { PLANES, CATEGORIAS } from "../data/cursos";

// Acepta el id del plan (o el plan completo). Compara también como texto por si el id llega como número.
export const buscarPlan = (id) => {
  if (id && typeof id === "object") return id;
  return (
    PLANES.find((p) => p.id === id) ??
    PLANES.find((p) => String(p.id) === String(id))
  );
};

// Nivel 0 = sin plan
export const nivelDe = (planId) => buscarPlan(planId)?.nivel ?? 0;

// ¿El plan del usuario alcanza para ver este video?
export const puedeVer = (planUsuario, planRequerido) =>
  nivelDe(planUsuario) >= nivelDe(planRequerido);

const limpiarId = (v = "") =>
  String(v)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

// Verifica si un módulo específico está desbloqueado para el usuario
export const moduloDesbloqueado = (
  moduloId,
  modulosComprados = [],
  planUsuario = null,
) => {
  if (!moduloId) return false;
  const objetivo = limpiarId(moduloId);
  // Banco de ayuda está disponible para los 3 planes siempre que haya plan activo
  if (objetivo === "banco-ayuda")
    return nivelDe(planUsuario) >= 1 || Boolean(planUsuario);
  // Si tiene el plan completo (ej. nivel 3 o 'completo'), ve todo
  if (nivelDe(planUsuario) >= 3 || planUsuario === "completo") return true;
  if (!Array.isArray(modulosComprados) || modulosComprados.length === 0)
    return false;

  return modulosComprados.some((m) => limpiarId(m) === objetivo);
};

export const etiquetaAcceso = () => "";

export const nombreCategoria = (id) =>
  CATEGORIAS.find((c) => c.id === id)?.nombre ?? "";

export const formatoMXN = (n) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(n);

export const precioDe = (plan, periodo) =>
  periodo === "anual" ? plan.precioAnual : plan.precioMensual;

// Cuántos módulos incluye un plan: 1 (individual), 3 (intermedio) o todos (completo).
// Si el panel manda "maxModulos" en el plan, se usa ese valor; si no, se deduce del nivel.
export const limiteModulos = (planOId) => {
  const plan = buscarPlan(planOId);
  // Si no se encuentra el plan, mínimo 1 módulo: nunca 0 (así nunca se paga sin poder elegir).
  if (!plan) return 1;
  const max = Number(plan.maxModulos);
  if (Number.isFinite(max) && max > 0) return max;
  if ((plan.nivel ?? 0) >= 3) return Infinity;
  return Number(plan.nivel) === 2 ? 3 : 1;
};
