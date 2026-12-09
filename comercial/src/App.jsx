function Pricing() {
  const [ciclo, setCiclo] = useState('mensual')

  const planes =
    ciclo === 'mensual'
      ? [
          {
            etiqueta: 'UNITARIO MENSUAL',
            titulo: '1 Sección',
            desc: 'Elige una sección para comenzar a tu ritmo.',
            precio: '$50',
            unidad: 'MXN / mes',
            ahorro: 'Ideal para probar o enfocarte en un tema',
            destacado: false,
            items: [
              'Acceso mensual a 1 sección a elegir',
              'Contenido exclusivo de esa categoría',
              'Acceso desde tus dispositivos',
            ],
            cta: 'Elegir 1 sección ($50)',
            asunto: 'Suscripción mensual 1 sección ($50) Reinicio',
          },
          {
            etiqueta: 'PAQUETE MENSUAL',
            titulo: '3 Secciones',
            desc: 'Combina tres áreas clave de tu desarrollo.',
            precio: '$100',
            unidad: 'MXN / mes',
            ahorro: 'Ahorras $50 MXN vs. pagar por separado',
            destacado: false,
            items: [
              'Acceso mensual a 3 secciones a elegir',
              'Más áreas para avanzar en paralelo',
              'Acceso desde tus dispositivos',
            ],
            cta: 'Elegir 3 secciones ($100)',
            asunto: 'Suscripción mensual 3 secciones ($100) Reinicio',
          },
          {
            etiqueta: 'ACCESO COMPLETO MENSUAL',
            titulo: 'Todas las 6 Secciones',
            desc: 'Todo el catálogo de secciones disponible cada mes.',
            precio: '$200',
            unidad: 'MXN / mes',
            ahorro: 'Ahorras $100 MXN frente al pago unitario',
            destacado: true,
            badge: 'TODO INCLUIDO',
            items: [
              'Acceso mensual a las 6 secciones completas',
              'Biblioteca completa y materiales incluidos',
              'Acceso desde tus dispositivos',
            ],
            cta: 'Elegir 6 secciones ($200)',
            asunto: 'Suscripción mensual 6 secciones ($200) Reinicio',
          },
        ]
      : [
          {
            etiqueta: 'UNITARIO ANUAL',
            titulo: '1 Sección · Anual',
            desc: 'Doce meses de continuidad en una sección.',
            precio: '$500',
            unidad: 'MXN / año',
            ahorro: 'Equivale a 10 meses (2 meses gratis)',
            destacado: false,
            items: [
              'Acceso durante 12 meses a 1 sección',
              'Contenido exclusivo de esa categoría',
              'Acceso desde tus dispositivos',
            ],
            cta: 'Elegir plan anual ($500)',
            asunto: 'Suscripción anual 1 sección ($500) Reinicio',
          },
          {
            etiqueta: 'PAQUETE ANUAL',
            titulo: '3 Secciones · Anual',
            desc: 'Doce meses combinando tres secciones clave.',
            precio: '$1,000',
            unidad: 'MXN / año',
            ahorro: 'Equivale a 10 meses (2 meses gratis)',
            destacado: false,
            items: [
              'Acceso durante 12 meses a 3 secciones',
              'Más áreas para avanzar en paralelo',
              'Acceso desde tus dispositivos',
            ],
            cta: 'Elegir plan anual ($1,000)',
            asunto: 'Suscripción anual 3 secciones ($1,000) Reinicio',
          },
          {
            etiqueta: 'ACCESO COMPLETO ANUAL',
            titulo: 'Todas las 6 Secciones · Anual',
            desc: 'Doce meses con todas las secciones desbloqueadas.',
            precio: '$2,000',
            unidad: 'MXN / año',
            ahorro: 'Equivale a 10 meses (2 meses gratis)',
            destacado: true,
            badge: 'MEJOR VALOR',
            items: [
              'Acceso durante 12 meses a las 6 secciones',
              'Biblioteca completa y materiales incluidos',
              'Acceso desde tus dispositivos',
            ],
            cta: 'Elegir plan anual ($2,000)',
            asunto: 'Suscripción anual 6 secciones ($2,000) Reinicio',
          },
        ]

  return (
    <section className="pricing-section page-width" id="planes">
      <SectionHeading
        eyebrow="PRECIOS MENSUAL"
        title="Tu crecimiento, a tu manera."
        text="$50 MXN por 1 sección (unitario), $100 MXN por 3 secciones o $200 MXN por las 6 secciones."
      />

      <div style={{ display: 'inline-flex', gap: '6px', padding: '4px', marginBottom: '28px', border: '1px solid rgba(255,255,255,.14)', background: '#111512' }}>
        <button
          type="button"
          onClick={() => setCiclo('mensual')}
          style={{
            minHeight: '36px',
            padding: '0 16px',
            border: 0,
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '12px',
            background: ciclo === 'mensual' ? '#2bea5f' : 'transparent',
            color: ciclo === 'mensual' ? '#061008' : '#a1aaa3',
          }}
        >
          Mensual
        </button>
        <button
          type="button"
          onClick={() => setCiclo('anual')}
          style={{
            minHeight: '36px',
            padding: '0 16px',
            border: 0,
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '12px',
            background: ciclo === 'anual' ? '#2bea5f' : 'transparent',
            color: ciclo === 'anual' ? '#061008' : '#a1aaa3',
          }}
        >
          Anual
        </button>
      </div>

      <div className="pricing-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
        {planes.map((plan) => (
          <article key={plan.titulo} className={`price-card ${plan.destacado ? 'price-featured' : ''}`}>
            {plan.badge && <div className="popular-tag">{plan.badge}</div>}
            <span className="plan-label">{plan.etiqueta}</span>
            <h3>{plan.titulo}</h3>
            <p className="plan-description">{plan.desc}</p>
            <div className="price">
              <strong>{plan.precio}</strong>
              <span>{plan.unidad}</span>
            </div>
            <span className="saving">{plan.ahorro}</span>
            <div className="price-divider" />
            <ul>
              {plan.items.map((item) => (
                <li key={item}>
                  <Check /> {item}
                </li>
              ))}
            </ul>
            <a
              className={plan.destacado ? 'button' : 'button button-outline'}
              href={`mailto:hola@reinicio.com?subject=${encodeURIComponent(plan.asunto)}`}
            >
              {plan.cta} <ArrowRight size={16} />
            </a>
          </article>
        ))}
      </div>

      <p className="pricing-disclaimer">
        Los botones son demostrativos en esta primera versión. El registro y el cobro se conectarán al sistema existente en una siguiente etapa.
      </p>
    </section>
  )
}