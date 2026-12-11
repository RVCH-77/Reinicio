import Modal from "./Modal";

const PREGUNTAS = [
  [
    "¿Qué incluye cada plan?",
    "El estándar abre los cursos básicos, el plus suma los intermedios y descargas, y el premium abre todo el catálogo.",
  ],
  [
    "¿Puedo cambiar de plan?",
    "Sí. En Suscripciones eliges otro plan y el cambio aplica de inmediato.",
  ],
  [
    "¿Cómo cancelo?",
    "Abre el menú de tu cuenta (arriba a la derecha) y elige Cancelar suscripción.",
  ],
  [
    "¿Pago mensual o anual?",
    "Tú eliges en Suscripciones. El pago anual sale más barato que doce meses sueltos.",
  ],
];

export default function AyudaModal({ onCerrar }) {
  return (
    <Modal titulo="Ayuda" onCerrar={onCerrar}>
      <div className="ayuda">
        {PREGUNTAS.map(([p, r]) => (
          <details key={p} className="ayuda__item">
            <summary>{p}</summary>
            <p>{r}</p>
          </details>
        ))}
      </div>
    </Modal>
  );
}
