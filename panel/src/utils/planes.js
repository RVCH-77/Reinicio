// Quién ve un video según el plan que le asignas:
// un plan ve todo lo de su nivel o menor.
export const quienLoVe = (planElegido, planes) => {
  if (!planElegido) return "";
  const lo = planes
    .filter((p) => p.nivel >= planElegido.nivel)
    .map((p) => p.nombre.replace(/^Plan\s+/i, ""));
  if (lo.length === planes.length) return "Lo ven todos los planes.";
  if (lo.length === 1) return `Solo lo ve el plan ${lo[0]}.`;
  return `Lo ven los planes ${lo.slice(0, -1).join(", ")} y ${lo.at(-1)}.`;
};
