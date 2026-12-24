import { SITE, pathFor, waLink } from "../site.js";
import { mediaPath } from "./Media.jsx";
import { Phone, WhatsApp } from "./Icons.jsx";

export function Figures({ lang, t }) {
  const shots = [["products", "products"], ["recipes-detail", "stock"], ["tables-detail", "staff"]];
  return (
    <section className="figures" aria-labelledby="figures-title">
      <div className="wrap figures-grid">
        <div className="figures-copy">
          <h2 id="figures-title">{t.figures.title}</h2>
          <p className="lead">{t.figures.lead}</p>
          <ul className="ticks">{t.figures.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <p className="fine">{t.ui.demoData}</p>
        </div>
        <div className="figures-shots" dir="ltr">
          {shots.map(([file, key]) => (
            <img key={file} src={mediaPath(lang, `${file}.webp`)} alt={t.carte.items[key][0]} loading="lazy" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Start({ lang, t }) {
  return (
    <section className="start">
      <div className="wrap start-grid">
        <div>
          <h2>{t.start.title}</h2>
          <ol className="steps">{t.start.steps.map(([h, p]) => <li key={h}><h3>{h}</h3><p>{p}</p></li>)}</ol>
        </div>
        <aside className="ticket">
          <h2>{t.ui.nav.pricing}</h2>
          <dl>
            {Object.entries(t.pricing.plans).map(([k, [name, price, per]]) => (
              <div key={k}><dt>{name}</dt><dd><b>{price}</b> {per}</dd></div>
            ))}
          </dl>
          <p>{t.pricing.teaser}</p>
          <a className="btn btn-green" href={pathFor("pricing", lang)}>{t.pricing.teaserCta}</a>
        </aside>
      </div>
    </section>
  );
}

export function Faq({ t }) {
  return (
    <section className="faq">
      <div className="wrap faq-grid">
        <h2>{t.faq.title}</h2>
        <div>
          {t.faq.items.map(([q, a]) => (
            <details key={q} name="faq"><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Cta({ lang, t }) {
  return (
    <section className="cta">
      <div className="wrap cta-in">
        <h2><span>{t.cta.title[0]}</span> <span className="gold">{t.cta.title[1]}</span></h2>
        <p className="lead">{t.cta.lead}</p>
        <div className="actions">
          <a className="btn btn-gold" href={pathFor("contact", lang)}>{t.ui.demo}</a>
          <a className="btn btn-ghost" href={waLink(t.ui.waText)}><WhatsApp />{t.ui.whatsapp}</a>
          <a className="btn btn-ghost" href={SITE.phoneHref}><Phone /><bdi dir="ltr">{SITE.phoneDisplay}</bdi></a>
        </div>
      </div>
    </section>
  );
}
