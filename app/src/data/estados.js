// Los 32 estados de la República (entidades federativas).
export const ESTADOS = [
  "Aguascalientes",
  "Baja California",
  "Baja California Sur",
  "Campeche",
  "Chiapas",
  "Chihuahua",
  "Ciudad de México",
  "Coahuila",
  "Colima",
  "Durango",
  "Estado de México",
  "Guanajuato",
  "Guerrero",
  "Hidalgo",
  "Jalisco",
  "Michoacán",
  "Morelos",
  "Nayarit",
  "Nuevo León",
  "Oaxaca",
  "Puebla",
  "Querétaro",
  "Quintana Roo",
  "San Luis Potosí",
  "Sinaloa",
  "Sonora",
  "Tabasco",
  "Tamaulipas",
  "Tlaxcala",
  "Veracruz",
  "Yucatán",
  "Zacatecas",
];

const CLAVE = "reinicio_estado";

export const leerEstado = () => {
  try {
    const v = localStorage.getItem(CLAVE);
    return ESTADOS.includes(v) ? v : "";
  } catch {
    return "";
  }
};

export const guardarEstado = (estado) => {
  try {
    localStorage.setItem(CLAVE, estado);
  } catch {
    // sin almacenamiento disponible: se ignora
  }
};
