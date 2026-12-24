import { useState } from "react";
import { LANGS, PRICES, waLink } from "../site.js";
import { Cta, Faq } from "../components/Sections.jsx";

function Calculator({ lang, t }) {
  const [sales, setSales] = useState(4000);
  const c = t.pricing.calc;
  const money = (n) => `${new Intl.NumberFormat(LANGS[lang].locale, { maximumFractionDigits: 0 }).format(n)} ${t.pricing.currency}`;
  const cost = { usage: sales * PRICES.rate, monthly: PRICES.monthly, yearly: PRICES.yearly / 12 };
  const best = Object.keys(cost).reduce((a, b) => (cost[b] < cost[a] ? b : a));
  const top = Math.max(...Object.values(cost));
  return (
    <section className="calc" aria-labelledby="calc-title">
      <div className="wrap calc-grid">
        <div>
          <h2 id="calc-title">{c.title}</h2>
          <label htmlFor="sales">{c.label}</label>
          <output htmlFor="sales">{money(sales)}</output>
          <input id="sales" type="range" min="500" max="20000" step="250" value={sales} aria-valuetext={money(sales)} onChange={(e) => setSales(+e.target.value)} style={{ "--fill": `${((sales - 500) / 19500) * 100}%` }} />
        </div>
        <ul className="bars" aria-live="polite">
          {Object.entries(cost).map(([k, v]) => (
            <li key={k} className={k === best ? "is-best" : undefined}>
              <span className="bar-name">{t.pricing.plans[k][0]}{k === best && <mark>{c.best}</mark>}</span>
              <span className="bar"><i style={{ width: `${(v / top) * 100}%` }} /></span>
              <span className="bar-cost">{money(v)} <small>{c.perMonth}</small></span>
            </li>
          ))}
        </ul>
        <p className="fine">{c.note}</p>
      </div>
    </section>
  );
}

export default function Pricing({ lang, t }) {
  return (
    <>
      <div className="page-head"><div className="wrap">
        <h1>{t.pricing.title}</h1>
        <p className="lead">{t.pricing.lead}</p>
      </div></div>
      <section className="plans"><div className="wrap plans-grid">
        {Object.entries(t.pricing.plans).map(([key, [name, price, per, points]]) => (
          <article className="plan" key={key}>
            <h2>{name}</h2>
            <p className="plan-price"><b>{price}</b> <span>{per}</span></p>
            <ul className="ticks">{points.map((p) => <li key={p}>{p}</li>)}</ul>
            <a className="btn btn-green" href={waLink(t.pricing.waPlan(name))}>{t.pricing.choose}</a>
          </article>
        ))}
      </div></section>
      <Calculator lang={lang} t={t} />
      <Faq t={t} />
      <Cta lang={lang} t={t} />
    </>
  );
}
