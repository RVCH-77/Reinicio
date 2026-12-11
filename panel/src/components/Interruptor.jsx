// Switch accesible (role="switch") en lugar de un checkbox
export default function Interruptor({
  activo,
  onCambiar,
  etiqueta,
  disabled = false,
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      className={"interruptor" + (activo ? " interruptor--activo" : "")}
      onClick={() => onCambiar(!activo)}
      disabled={disabled}
    >
      <span className="interruptor__bola" />
    </button>
  );
}
