import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CirclePlay,
  Clock3,
  Compass,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'

const categories = [
  {
    name: 'MENTE',
    detail: 'Pensamiento, enfoque y crecimiento',
    image:
      'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'CUERPO',
    detail: 'Bienestar, energía y disciplina',
    image:
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'FINANZAS',
    detail: 'Educación y decisiones inteligentes',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'JURÍDICO',
    detail: 'Conoce tus derechos y obligaciones',
    image:
      'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'PROYECTO DE VIDA',
    detail: 'Propósito, dirección y objetivos',
    image:
      'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'YO',
    detail: 'Autoconocimiento y evolución',
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85',
  },
]

const featured = [
  {
    tag: 'DESARROLLO PERSONAL',
    title: 'Diseña la vida que quieres construir',
    description:
      'Ideas y herramientas para convertir tus intenciones en decisiones y acciones concretas.',
    image:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=90',
    length: '38 min',
  },
  {
    tag: 'MENTALIDAD',
    title: 'El poder de cambiar tu perspectiva',
    description:
      'Cuestiona tus patrones y abre espacio para nuevas posibilidades.',
    image:
      'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1600&q=90',
    length: '24 min',
  },
  {
    tag: 'FINANZAS',
    title: 'Toma el control de tus decisiones',
    description:
      'Una mirada práctica a los hábitos que fortalecen tu relación con el dinero.',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=90',
    length: '31 min',
  },
]

const faqs = [
  {
    question: '¿Qué incluye mi suscripción?',
    answer:
      'Acceso a las secciones y contenidos de Reinicio según el plan mensual que elijas mientras tu suscripción esté activa.',
  },
  {
    question: '¿Puedo cancelar mi plan?',
    answer:
      'Las condiciones de cancelación se mostrarán durante el proceso de contratación.',
  },
  {
    question: '¿Puedo acceder desde mi celular?',
    answer:
      'Sí. Esta página está diseñada para adaptarse a computadoras, tabletas y teléfonos móviles.',
  },
  {
    question: '¿Cuál es la diferencia entre los planes mensuales?',
    answer:
      'Puedes elegir 1 sección unitaria por $50 MXN/mes, 3 secciones por $100 MXN/mes o el acceso a las 6 secciones por $200 MXN/mes.',
  },
]

const styles = `
.comercial-page {
  --com-green: #2bea5f;
  --com-green-hover: #5cf283;
  --com-bg: #080a09;
  --com-panel: #111512;
  --com-text: #f4f4f4;
  --com-muted: #a1aaa3;
  width: 100%;
  min-height: 100vh;
  overflow: hidden;
  color: var(--com-text);
  background: var(--com-bg);
  font-family: 'Sora', 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
}
.comercial-page * { box-sizing: border-box; }
.comercial-page a { color: inherit; text-decoration: none; }
.comercial-page button { font: inherit; }
.comercial-page .com-wrap { width: min(1160px, calc(100% - 64px)); margin: 0 auto; }
.comercial-page .com-header {
  height: 76px; position: absolute; z-index: 10; top: 0; left: 0; width: 100%;
  border-bottom: 1px solid rgba(255,255,255,.12);
  background: rgba(7,9,8,.48); backdrop-filter: blur(14px);
}
.comercial-page .com-nav { width: min(1320px, calc(100% - 64px)); height: 100%; margin: auto; display:flex; align-items:center; justify-content:space-between; gap:24px; }
.comercial-page .com-brand { display:flex; align-items:center; gap:10px; font-size:16px; font-weight:800; letter-spacing:.16em; white-space:nowrap; }
.comercial-page .com-brand-mark { width:30px; height:30px; display:grid; place-items:center; color:#071009; background:var(--com-green); font-size:21px; font-weight:900; clip-path:polygon(0 0,100% 0,100% 72%,72% 100%,0 100%); }
.comercial-page .com-nav-links, .comercial-page .com-nav-actions { display:flex; align-items:center; gap:28px; }
.comercial-page .com-nav-links a, .comercial-page .com-login { color:#d5d8d5; font-size:12px; }
.comercial-page .com-nav-links a:hover, .comercial-page .com-login:hover { color:var(--com-green); }
.comercial-page .com-btn {
  min-height:46px; padding:0 20px; display:inline-flex; align-items:center; justify-content:center; gap:10px;
  border:1px solid var(--com-green); background:var(--com-green); color:#061008;
  font-size:12px; font-weight:800; cursor:pointer; transition:.2s ease;
}
.comercial-page .com-btn:hover { background:var(--com-green-hover); transform:translateY(-2px); }
.comercial-page .com-btn-ghost { color:#fff; border-color:rgba(255,255,255,.38); background:rgba(10,12,11,.28); }
.comercial-page .com-btn-ghost:hover { color:#fff; background:rgba(255,255,255,.12); }
.comercial-page .com-hero { min-height:690px; height:min(760px,90vh); position:relative; display:flex; align-items:center; background:#101713; }
.comercial-page .com-hero-image { position:absolute; inset:0; background-size:cover; background-position:center 48%; filter:saturate(.65); }
.comercial-page .com-hero-shade { position:absolute; inset:0; background:linear-gradient(90deg,rgba(5,9,7,.96),rgba(5,9,7,.80) 42%,rgba(5,9,7,.22)),linear-gradient(0deg,var(--com-bg),transparent 25%); }
.comercial-page .com-hero-content { position:relative; z-index:1; padding-top:76px; }
.comercial-page .com-eyebrow { display:flex; align-items:center; gap:10px; color:var(--com-green); font-size:10px; font-weight:800; letter-spacing:.18em; }
.comercial-page .com-eyebrow:before { content:''; width:26px; height:1px; background:var(--com-green); }
.comercial-page .com-hero h1 { max-width:780px; margin:24px 0 20px; font-size:clamp(44px,6.2vw,76px); line-height:1.06; letter-spacing:-.065em; font-weight:800; }
.comercial-page .com-hero h1 em, .comercial-page .com-faq-intro h2 em { color:var(--com-green); font-style:normal; }
.comercial-page .com-hero-copy { max-width:510px; color:#c0c6c1; font-size:15px; line-height:1.8; margin:0 0 28px; }
.comercial-page .com-hero-buttons { display:flex; flex-wrap:wrap; gap:12px; }
.comercial-page .com-proof { display:flex; align-items:center; gap:18px; margin-top:34px; color:#c7ccc8; font-size:11px; }
.comercial-page .com-proof span { display:flex; align-items:center; gap:8px; }
.comercial-page .com-proof svg { color:var(--com-green); }
.comercial-page .com-section { padding-top:100px; padding-bottom:100px; }
.comercial-page .com-heading { display:flex; justify-content:space-between; align-items:flex-end; gap:28px; margin-bottom:32px; }
.comercial-page .com-heading h2, .comercial-page .com-faq-intro h2 { margin:15px 0 9px; font-size:clamp(29px,3.5vw,42px); line-height:1.16; letter-spacing:-.05em; font-weight:800; }
.comercial-page .com-heading p, .comercial-page .com-faq-intro>p { margin:0; color:var(--com-muted); font-size:13px; line-height:1.7; }
.comercial-page .com-text-link { display:flex; align-items:center; gap:8px; color:var(--com-green); font-size:12px; white-space:nowrap; }
.comercial-page .com-featured { height:420px; position:relative; overflow:hidden; background:#18221b; }
.comercial-page .com-featured-photo { position:absolute; inset:0; background-size:cover; background-position:center; }
.comercial-page .com-featured-shade { position:absolute; inset:0; background:linear-gradient(90deg,rgba(5,8,6,.94),rgba(5,8,6,.68) 48%,rgba(5,8,6,.08)),linear-gradient(0deg,rgba(0,0,0,.4),transparent 45%); }
.comercial-page .com-featured-content { position:absolute; left:6%; top:50%; transform:translateY(-50%); max-width:470px; }
.comercial-page .com-pill { display:inline-flex; align-items:center; gap:7px; color:var(--com-green); font-size:9px; font-weight:800; letter-spacing:.12em; }
.comercial-page .com-featured-content h3 { margin:16px 0 12px; font-size:34px; line-height:1.15; letter-spacing:-.04em; }
.comercial-page .com-featured-content p { color:#c5cbc6; font-size:13px; line-height:1.7; }
.comercial-page .com-meta { display:flex; gap:20px; margin:20px 0 24px; color:#d1d5d2; font-size:10px; }
.comercial-page .com-meta span { display:flex; align-items:center; gap:7px; }
.comercial-page .com-meta svg { color:var(--com-green); }
.comercial-page .com-dots { position:absolute; right:25px; bottom:25px; display:flex; gap:7px; }
.comercial-page .com-dots button { width:24px; height:3px; border:0; padding:0; background:rgba(255,255,255,.4); cursor:pointer; }
.comercial-page .com-dots button.active { width:38px; background:var(--com-green); }
.comercial-page .com-category-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
.comercial-page .com-category { height:270px; position:relative; overflow:hidden; background:#171b18; }
.comercial-page .com-category img { width:100%; height:100%; object-fit:cover; filter:saturate(.7); transition:transform .5s,filter .5s; }
.comercial-page .com-category:hover img { transform:scale(1.06); filter:saturate(1); }
.comercial-page .com-category:after { content:''; position:absolute; inset:0; background:linear-gradient(0deg,rgba(4,7,5,.94),rgba(4,7,5,.04) 76%); }
.comercial-page .com-category-info { position:absolute; z-index:1; left:20px; right:18px; bottom:19px; }
.comercial-page .com-category-info small { color:var(--com-green); font-size:9px; letter-spacing:.1em; }
.comercial-page .com-category-info h3 { margin:7px 0 5px; font-size:18px; }
.comercial-page .com-category-info p { margin:0; color:#c0c6c1; font-size:11px; }
.comercial-page .com-lock { position:absolute; z-index:2; right:17px; top:17px; color:var(--com-green); }
.comercial-page .com-note { display:flex; align-items:center; gap:8px; color:#969e98; font-size:10px; margin:17px 0 0; }
.comercial-page .com-note svg { color:var(--com-green); }
.comercial-page .com-benefits { background:#101411; border-block:1px solid rgba(255,255,255,.06); }
.comercial-page .com-benefit-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:38px; margin-top:52px; }
.comercial-page .com-benefit { padding-top:22px; border-top:1px solid rgba(255,255,255,.2); }
.comercial-page .com-benefit-icon { width:44px; height:44px; display:grid; place-items:center; margin-bottom:22px; color:var(--com-green); background:rgba(43,234,95,.1); }
.comercial-page .com-benefit h3 { margin:0 0 10px; font-size:18px; }
.comercial-page .com-benefit p { max-width:290px; margin:0; color:#a7aea8; font-size:12px; line-height:1.8; }
.comercial-page .com-pricing-grid { max-width:1080px; margin:44px auto 0; display:grid; grid-template-columns:repeat(3,1fr); gap:16px; }
.comercial-page .com-price-card { position:relative; padding:32px 28px; border:1px solid rgba(255,255,255,.13); background:#111512; display:flex; flex-direction:column; }
.comercial-page .com-price-card.featured { border-color:rgba(43,234,95,.7); background:linear-gradient(150deg,rgba(43,234,95,.09),#111512 48%); }
.comercial-page .com-popular { position:absolute; top:0; right:0; padding:8px 12px; background:var(--com-green); color:#071009; font-size:8px; font-weight:900; letter-spacing:.1em; }
.comercial-page .com-plan-label { color:var(--com-green); font-size:9px; font-weight:800; letter-spacing:.15em; }
.comercial-page .com-price-card h3 { margin:12px 0 6px; font-size:23px; }
.comercial-page .com-plan-description { color:#9da59e; font-size:11px; line-height:1.5; }
.comercial-page .com-price { display:flex; align-items:baseline; gap:9px; margin-top:14px; }
.comercial-page .com-price strong { font-size:40px; letter-spacing:-.06em; }
.comercial-page .com-price span { color:#aab1ab; font-size:11px; }
.comercial-page .com-saving { display:block; margin-top:8px; color:var(--com-green); font-size:10px; }
.comercial-page .com-price-divider { height:1px; margin:22px 0; background:rgba(255,255,255,.12); }
.comercial-page .com-price-card ul { display:grid; gap:13px; list-style:none; padding:0; margin:0 0 28px; flex:1; }
.comercial-page .com-price-card li { display:flex; align-items:center; gap:9px; color:#d2d7d3; font-size:11px; }
.comercial-page .com-price-card li svg { width:15px; flex:none; color:var(--com-green); }
.comercial-page .com-price-card .com-btn { width:100%; }
.comercial-page .com-disclaimer { max-width:1080px; margin:17px auto 0; color:#737d75; font-size:10px; line-height:1.6; }
.comercial-page .com-faq { display:grid; grid-template-columns:.8fr 1.2fr; gap:70px; }
.comercial-page .com-faq-list { border-top:1px solid rgba(255,255,255,.12); }
.comercial-page .com-faq-item { border-bottom:1px solid rgba(255,255,255,.12); }
.comercial-page .com-faq-item button { width:100%; display:flex; justify-content:space-between; align-items:center; gap:18px; padding:21px 0; border:0; background:none; color:#f0f2f0; text-align:left; font-size:13px; cursor:pointer; }
.comercial-page .com-faq-item button svg { flex:none; color:var(--com-green); transition:transform .2s; }
.comercial-page .com-faq-item.open button svg { transform:rotate(180deg); }
.comercial-page .com-faq-item p { margin:0; padding:0 30px 20px 0; color:#9da59e; font-size:12px; line-height:1.8; }
.comercial-page .com-footer { padding:45px 0 20px; background:#050706; border-top:1px solid rgba(255,255,255,.1); }
.comercial-page .com-footer-main { display:flex; justify-content:space-between; gap:25px; padding-bottom:38px; }
.comercial-page .com-footer-main p { margin:15px 0 0; color:#8f9991; font-size:11px; line-height:1.8; }
.comercial-page .com-footer-links { display:flex; flex-wrap:wrap; gap:23px; }
.comercial-page .com-footer-links a, .comercial-page .com-back-top { color:#aab1ab; font-size:10px; }
.comercial-page .com-footer-links a:hover, .comercial-page .com-back-top:hover { color:var(--com-green); }
.comercial-page .com-footer-bottom { display:flex; justify-content:space-between; gap:15px; padding-top:17px; border-top:1px solid rgba(255,255,255,.1); color:#6f7871; font-size:8px; letter-spacing:.1em; }
@media(max-width:960px) {
  .comercial-page .com-pricing-grid { grid-template-columns:1fr; }
}
@media(max-width:800px) {
  .comercial-page .com-wrap { width:calc(100% - 40px); }
  .comercial-page .com-nav { width:calc(100% - 40px); }
  .comercial-page .com-nav-links, .comercial-page .com-nav-actions { gap:16px; }
  .comercial-page .com-hero { min-height:650px; height:720px; }
  .comercial-page .com-category-grid { grid-template-columns:repeat(2,1fr); }
  .comercial-page .com-faq { gap:35px; }
}
@media(max-width:600px) {
  .comercial-page .com-header { height:66px; }
  .comercial-page .com-nav { width:calc(100% - 32px); }
  .comercial-page .com-nav-links { gap:12px; }
  .comercial-page .com-nav-links a:nth-child(2), .comercial-page .com-nav-links a:nth-child(3), .comercial-page .com-login { display:none; }
  .comercial-page .com-brand { font-size:13px; }
  .comercial-page .com-brand-mark { width:27px; height:27px; }
  .comercial-page .com-nav-actions .com-btn { min-height:36px; padding:0 11px; font-size:10px; }
  .comercial-page .com-hero { min-height:650px; height:690px; }
  .comercial-page .com-hero-shade { background:linear-gradient(90deg,rgba(5,9,7,.95),rgba(5,9,7,.72)),linear-gradient(0deg,var(--com-bg),transparent 25%); }
  .comercial-page .com-wrap { width:calc(100% - 34px); }
  .comercial-page .com-hero h1 { font-size:clamp(43px,11vw,57px); }
  .comercial-page .com-hero-copy { font-size:13px; }
  .comercial-page .com-hero-buttons { align-items:stretch; flex-direction:column; max-width:280px; }
  .comercial-page .com-proof { flex-wrap:wrap; gap:12px; font-size:9px; }
  .comercial-page .com-section { padding-top:76px; padding-bottom:76px; }
  .comercial-page .com-heading { display:block; }
  .comercial-page .com-heading h2, .comercial-page .com-faq-intro h2 { font-size:30px; }
  .comercial-page .com-text-link { margin-top:17px; }
  .comercial-page .com-featured { height:430px; }
  .comercial-page .com-featured-content { left:22px; right:22px; }
  .comercial-page .com-featured-content h3 { font-size:28px; }
  .comercial-page .com-category-grid { gap:9px; }
  .comercial-page .com-category { height:210px; }
  .comercial-page .com-category-info { left:12px; right:10px; bottom:13px; }
  .comercial-page .com-category-info h3 { font-size:14px; }
  .comercial-page .com-category-info p { font-size:9px; }
  .comercial-page .com-benefit-grid { grid-template-columns:1fr; gap:27px; margin-top:38px; }
  .comercial-page .com-pricing-grid { grid-template-columns:1fr; margin-top:30px; }
  .comercial-page .com-price-card { padding:28px 23px; }
  .comercial-page .com-faq { grid-template-columns:1fr; gap:26px; }
  .comercial-page .com-footer-main { flex-wrap:wrap; }
  .comercial-page .com-footer-links { width:100%; }
  .comercial-page .com-footer-bottom { flex-direction:column; }
}
`

function Brand() {
  return (
    <a className="com-brand" href="#comercial-inicio" aria-label="Reinicio, inicio">
      <span className="com-brand-mark">R</span>
      <span>REINICIO</span>
    </a>
  )
}

function SectionHeading({ eyebrow, title, text, link }) {
  return (
    <div className="com-heading">
      <div>
        <div className="com-eyebrow">{eyebrow}</div>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {link && (
        <a className="com-text-link" href="#comercial-planes">
          {link} <ArrowUpRight size={16} />
        </a>
      )}
    </div>
  )
}

export default function Comercial({ onIngresar }) {
  const [activeFeatured, setActiveFeatured] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)
  const currentFeatured = featured[activeFeatured]

  const goToLogin = () => {
    if (typeof onIngresar === 'function') {
      onIngresar()
    } else {
      window.location.hash = '#login'
    }
  }

  return (
    <div className="comercial-page">
      <style>{styles}</style>

      <header className="com-header">
        <div className="com-nav">
          <Brand />
          <nav className="com-nav-links" aria-label="Navegación principal">
            <a href="#comercial-explorar">Explorar</a>
            <a href="#comercial-beneficios">Beneficios</a>
            <a href="#comercial-planes">Planes</a>
          </nav>
          <div className="com-nav-actions">
            <button className="com-login" type="button" onClick={goToLogin}>
              Iniciar sesión
            </button>
            <a className="com-btn" href="#comercial-planes">
              Comenzar <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="com-hero" id="comercial-inicio">
          <div
            className="com-hero-image"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=2200&q=90')",
            }}
          />
          <div className="com-hero-shade" />
          <div className="com-wrap com-hero-content">
            <div className="com-eyebrow">CONOCIMIENTO PARA TU EVOLUCIÓN</div>
            <h1>
              Tu siguiente versión
              <br />
              <em>comienza hoy.</em>
            </h1>
            <p className="com-hero-copy">
              Una plataforma para aprender, desarrollar nuevas perspectivas y
              tomar mejores decisiones en tu vida personal y profesional.
            </p>
            <div className="com-hero-buttons">
              <a className="com-btn" href="#comercial-planes">
                Descubrir planes <ArrowRight size={17} />
              </a>
              <a className="com-btn com-btn-ghost" href="#comercial-explorar">
                <CirclePlay size={18} /> Explorar contenido
              </a>
            </div>
            <div className="com-proof">
              <span>
                <ShieldCheck size={16} /> Contenido exclusivo
              </span>
              <span>
                <Zap size={15} /> Aprende a tu ritmo
              </span>
            </div>
          </div>
        </section>

        <section className="com-section com-wrap" id="comercial-explorar">
          <SectionHeading
            eyebrow="SELECCIÓN REINICIO"
            title="Ideas que mueven tu mundo."
            text="Explora una biblioteca creada para acompañar tu crecimiento."
            link="Ver planes"
          />
          <div className="com-featured">
            <div
              className="com-featured-photo"
              style={{ backgroundImage: `url('${currentFeatured.image}')` }}
            />
            <div className="com-featured-shade" />
            <div className="com-featured-content">
              <span className="com-pill">
                <Sparkles size={13} /> {currentFeatured.tag}
              </span>
              <h3>{currentFeatured.title}</h3>
              <p>{currentFeatured.description}</p>
              <div className="com-meta">
                <span>
                  <Clock3 size={14} /> {currentFeatured.length}
                </span>
                <span>
                  <LockKeyhole size={14} /> Exclusivo
                </span>
              </div>
              <a className="com-btn" href="#comercial-planes">
                Desbloquear contenido <ArrowRight size={16} />
              </a>
            </div>
            <div className="com-dots" aria-label="Contenidos destacados">
              {featured.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  className={index === activeFeatured ? 'active' : ''}
                  onClick={() => setActiveFeatured(index)}
                  aria-label={`Mostrar destacado ${index + 1}`}
                  aria-pressed={index === activeFeatured}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="com-section com-wrap">
          <SectionHeading
            eyebrow="EXPLORA POR CATEGORÍA"
            title="Todo crecimiento comienza con curiosidad."
            text="Encuentra temas relevantes para cada dimensión de tu vida."
          />
          <div className="com-category-grid">
            {categories.map((category) => (
              <a
                className="com-category"
                href="#comercial-planes"
                key={category.name}
              >
                <img src={category.image} alt="" loading="lazy" />
                <span className="com-lock">
                  <LockKeyhole size={15} />
                </span>
                <div className="com-category-info">
                  <small>CONTENIDO EXCLUSIVO</small>
                  <h3>{category.name}</h3>
                  <p>{category.detail}</p>
                </div>
              </a>
            ))}
          </div>
          <p className="com-note">
            <LockKeyhole size={14} /> El catálogo completo está disponible para
            suscriptores.
          </p>
        </section>

        <section
          className="com-section com-benefits"
          id="comercial-beneficios"
        >
          <div className="com-wrap">
            <SectionHeading
              eyebrow="UNA EXPERIENCIA DIFERENTE"
              title="Invierte en lo que te transforma."
              text="Más que contenido: un espacio para seguir aprendiendo y evolucionando."
            />
            <div className="com-benefit-grid">
              <article className="com-benefit">
                <div className="com-benefit-icon">
                  <Compass size={22} />
                </div>
                <h3>Aprende con dirección</h3>
                <p>
                  Contenidos organizados para explorar temas que importan en tu
                  día a día.
                </p>
              </article>
              <article className="com-benefit">
                <div className="com-benefit-icon">
                  <Sparkles size={22} />
                </div>
                <h3>Amplía tu perspectiva</h3>
                <p>
                  Descubre nuevas ideas y enfoques para tomar decisiones con
                  mayor claridad.
                </p>
              </article>
              <article className="com-benefit">
                <div className="com-benefit-icon">
                  <Clock3 size={22} />
                </div>
                <h3>A tu propio ritmo</h3>
                <p>
                  Accede cuando quieras y avanza de acuerdo con tus tiempos y
                  objetivos.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="com-section com-wrap" id="comercial-planes">
          <SectionHeading
            eyebrow="PRECIOS MENSUAL"
            title="Tu crecimiento, a tu manera."
            text="$50 MXN por 1 sección (unitario), $100 MXN por 3 secciones o $200 MXN por las 6 secciones."
          />
          <div className="com-pricing-grid">
            <article className="com-price-card">
              <span className="com-plan-label">UNITARIO MENSUAL</span>
              <h3>1 Sección</h3>
              <p className="com-plan-description">
                $50 pesos cada sección (unitario) a tu elección.
              </p>
              <div className="com-price">
                <strong>$50</strong>
                <span>MXN / mes</span>
              </div>
              <span className="com-saving">
                Ideal para enfocarte en 1 sección
              </span>
              <div className="com-price-divider" />
              <ul>
                <li>
                  <Check /> Acceso mensual a 1 sección
                </li>
                <li>
                  <Check /> Contenido exclusivo de esa sección
                </li>
                <li>
                  <Check /> Acceso desde tus dispositivos
                </li>
              </ul>
              <button className="com-btn com-btn-ghost" type="button" onClick={goToLogin}>
                Elegir 1 sección ($50) <ArrowRight size={16} />
              </button>
            </article>

            <article className="com-price-card">
              <span className="com-plan-label">PAQUETE MENSUAL</span>
              <h3>3 Secciones</h3>
              <p className="com-plan-description">
                $100 pesos por 3 secciones a tu elección cada mes.
              </p>
              <div className="com-price">
                <strong>$100</strong>
                <span>MXN / mes</span>
              </div>
              <span className="com-saving">
                Ahorras $50 MXN vs. 3 secciones unitarias
              </span>
              <div className="com-price-divider" />
              <ul>
                <li>
                  <Check /> Acceso mensual a 3 secciones
                </li>
                <li>
                  <Check /> Combina las áreas que prefieras
                </li>
                <li>
                  <Check /> Acceso desde tus dispositivos
                </li>
              </ul>
              <button className="com-btn com-btn-ghost" type="button" onClick={goToLogin}>
                Elegir 3 secciones ($100) <ArrowRight size={16} />
              </button>
            </article>

            <article className="com-price-card featured">
              <span className="com-popular">TODAS LAS 6 SECCIONES</span>
              <span className="com-plan-label">ACCESO COMPLETO</span>
              <h3>Todas las 6 Secciones</h3>
              <p className="com-plan-description">
                $200 pesos por todas las 6 secciones disponibles cada mes.
              </p>
              <div className="com-price">
                <strong>$200</strong>
                <span>MXN / mes</span>
              </div>
              <span className="com-saving">
                Ahorras $100 MXN vs. pago unitario
              </span>
              <div className="com-price-divider" />
              <ul>
                <li>
                  <Check /> Acceso mensual a las 6 secciones
                </li>
                <li>
                  <Check /> Biblioteca y materiales incluidos
                </li>
                <li>
                  <Check /> Acceso desde tus dispositivos
                </li>
              </ul>
              <button className="com-btn" type="button" onClick={goToLogin}>
                Elegir 6 secciones ($200) <ArrowRight size={16} />
              </button>
            </article>
          </div>
          <p className="com-disclaimer">
            La contratación, el registro y el procesamiento de pagos deben
            conectarse al flujo real de Reinicio antes de publicar esta página.
          </p>
        </section>

        <section className="com-section com-wrap com-faq">
          <div className="com-faq-intro">
            <div className="com-eyebrow">PREGUNTAS FRECUENTES</div>
            <h2>
              ¿Tienes dudas?
              <br />
              <em>Empecemos por aquí.</em>
            </h2>
            <p>Encuentra respuestas sobre el acceso y la experiencia Reinicio.</p>
          </div>
          <div className="com-faq-list">
            {faqs.map((faq, index) => (
              <article
                className={`com-faq-item ${openFaq === index ? 'open' : ''}`}
                key={faq.question}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenFaq(openFaq === index ? -1 : index)
                  }
                  aria-expanded={openFaq === index}
                >
                  {faq.question}
                  <ChevronDown size={18} />
                </button>
                {openFaq === index && <p>{faq.answer}</p>}
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="com-footer">
        <div className="com-wrap">
          <div className="com-footer-main">
            <div>
              <Brand />
              <p>
                Conocimiento para construir
                <br />
                tu siguiente versión.
              </p>
            </div>
            <nav className="com-footer-links" aria-label="Enlaces del pie">
              <a href="#comercial-explorar">Explorar</a>
              <a href="#comercial-beneficios">Beneficios</a>
              <a href="#comercial-planes">Suscripciones</a>
            </nav>
            <a className="com-back-top" href="#comercial-inicio">
              VOLVER ARRIBA ↑
            </a>
          </div>
          <div className="com-footer-bottom">
            <span>
              © {new Date().getFullYear()} REINICIO. TODOS LOS DERECHOS
              RESERVADOS.
            </span>
            <span>CRECE CON INTENCIÓN.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}