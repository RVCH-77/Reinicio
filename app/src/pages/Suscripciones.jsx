import PlanCard from "../components/PlanCard";
import { PLANES } from "../data/cursos";

export default function Suscripciones({
  planUsuario,
  periodo,
  onCambiarPeriodo,
  onElegirPlan,
}) {
  return (
    <section aria-label="Suscripciones">
      <div className="periodo" role="radiogroup" aria-label="Forma de pago">
        {["mensual", "anual"].map((p) => (
          <button
            key={p}
            role="radio"
            aria-checked={periodo === p}
            className={
              "periodo__opcion" +
              (periodo === p ? " periodo__opcion--activa" : "")
            }
            onClick={() => onCambiarPeriodo(p)}
          >
            {p === "mensual" ? "Mensual" : "Anual"}
          </button>
        ))}
      </div>

      <div className="planes">
        {PLANES.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            periodo={periodo}
            esActual={planUsuario === plan.id}
            onElegir={onElegirPlan}
          />
        ))}
      </div>
    </section>
  );
}
