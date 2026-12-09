import { Check } from 'lucide-react'
import { formatoMXN, precioDe } from '../utils/acceso'

export default function PlanCard({ plan, periodo, esActual, onElegir }) {
  const precio = precioDe(plan, periodo)
  const mostrarRecomendado = !esActual && Boolean(plan.recomendado)

  return (
    <div className="plan">
      <div
        className={
          'plan__card' +
          (esActual ? ' plan__card--actual' : '') +
          (plan.recomendado ? ' plan__card--recomendado' : '')
        }
      >
        {esActual ? (
          <span className="plan__badge">Tu plan</span>
        ) : (
          mostrarRecomendado && <span className="plan__badge">Más elegido</span>
        )}

        <p className="plan__precio">
          {formatoMXN(precio)}
          <span>/{periodo === 'anual' ? 'año' : 'mes'}</span>
        </p>
        {periodo === 'anual' && (
          <p className="plan__ahorro">
            Equivale a {formatoMXN(Math.round(plan.precioAnual / 12))} al mes
          </p>
        )}

        <ul className="plan__lista">
          {plan.beneficios.map((b) => (
            <li key={b}>
              <Check size={18} strokeWidth={2.6} aria-hidden="true" /> {b}
            </li>
          ))}
        </ul>

        <button
          className="btn btn--primario plan__boton"
          disabled={esActual}
          onClick={() => onElegir(plan)}
        >
          {esActual ? 'Plan actual' : 'Suscribirme'}
        </button>
      </div>

      <p className="plan__nombre">
        {plan.nombre} {formatoMXN(precio)} MXN
      </p>
    </div>
  )
}