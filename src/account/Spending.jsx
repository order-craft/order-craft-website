import { useEffect, useState } from "react";
import { api } from "./api.js";
import { Loading, Problem, fill, formatters, useAccount } from "./ui.jsx";

const PERIODS = ["30d", "90d", "365d", "all"];

/** One series, one colour. Every column is a button-sized target that names itself. */
function Columns({ items, tone }) {
  const max = Math.max(...items.map((i) => i.value), 0);
  const peak = items.findIndex((i) => i.value === max);
  const [on, setOn] = useState(null);
  return (
    <div className={`columns ${tone || ""}`} onPointerLeave={() => setOn(null)}>
      {items.map((item, i) => (
        <div
          key={item.key} className={`column ${on === i ? "is-on" : ""}`} tabIndex={0} role="img" aria-label={`${item.long}: ${item.text}`}
          onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)}
        >
          <div className="column-plot">
            {max > 0 && (on === null ? i === peak : on === i) && (
              <span className="column-tip" style={{ bottom: `calc(${(item.value / max) * 100}% + 6px)` }}>{item.text}</span>
            )}
            <i style={{ height: max ? `${(item.value / max) * 100}%` : 0 }} />
          </div>
          <small>{item.short}</small>
        </div>
      ))}
    </div>
  );
}

function Ranking({ items }) {
  const max = Math.max(...items.map((i) => i.value), 0) || 1;
  return (
    <ol className="ranking">
      {items.map((i) => (
        <li key={i.key}>
          <span><bdi>{i.name}</bdi><small><bdi>{i.sub}</bdi>{i.more && <> · {i.more}</>}</small></span>
          <b>{i.text}</b>
          <span className="rank-bar" aria-hidden="true"><i style={{ width: `${(i.value / max) * 100}%` }} /></span>
        </li>
      ))}
    </ol>
  );
}

export default function Spending() {
  const { t, lang } = useAccount();
  const f = formatters(lang);
  const [period, setPeriod] = useState("365d");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const load = () => {
    let here = true;
    setError(null);
    api("GET", `/customer/spending?period=${period}`).then((r) => here && setData(r), (e) => here && setError(e));
    return () => { here = false; };
  };
  useEffect(load, [period]);

  // 2024-01-01 was a Monday.
  const weekday = (i) => f.weekday(Date.UTC(2024, 0, 1 + i));
  const change = data?.previous?.spent > 0 ? data.spent / data.previous.spent - 1 : null;
  return (
    <div className="spending">
      <header className="spending-head">
        <div><h1>{t.spendingTitle}</h1><p>{t.spendingNote}</p></div>
        <div className="chips" role="group" aria-label={t.period}>
          {PERIODS.map((p) => <button key={p} type="button" aria-pressed={p === period} onClick={() => setPeriod(p)}>{t[`p_${p}`]}</button>)}
        </div>
      </header>
      {error && <Problem error={error} retry={load} />}
      {!data && !error && <Loading />}
      {data && !error && (
        <>
          <dl className="figures-row">
            <div className="is-main">
              <dt>{t.spent}</dt><dd>{f.money(data.spent)}</dd>
              {change !== null && <dd className="change">{Math.abs(change) < 0.005 ? t.same : fill(change > 0 ? t.upBy : t.downBy, { p: f.percent(Math.abs(change)) })}</dd>}
            </div>
            <div><dt>{t.ordersCount}</dt><dd>{f.count(data.orders)}</dd></div>
            <div><dt>{t.average}</dt><dd>{f.money(data.average)}</dd></div>
            <div><dt>{t.placesCount}</dt><dd>{f.count(data.placeCount)}</dd></div>
          </dl>
          {data.orders === 0 ? <div className="empty"><h2>{t.emptySpending}</h2><p>{t.emptyOrdersBody}</p></div> : (
            <div className="boards">
              <section className="board">
                <h2>{t.topPlaces}</h2>
                <Ranking items={data.places.map((p) => ({ key: p.place.id, name: p.place.name, sub: fill(t.times, { n: f.count(p.orders) }), value: p.spent, text: f.money(p.spent) }))} />
              </section>
              <section className="board">
                <h2>{t.topProducts}</h2>
                <Ranking items={data.products.slice(0, 6).map((p, i) => ({ key: i, name: p.name, sub: p.place, more: f.money(p.spent), value: p.quantity, text: fill(t.times, { n: f.count(p.quantity) }) }))} />
              </section>
            </div>
          )}
          <div className="boards">
            {data.orders > 0 && (
              <section className="board">
                <h2>{t.weekdays}</h2><p>{t.weekdaysHint}</p>
                <Columns items={data.weekdays.map((n, i) => ({ key: i, value: n, text: f.count(n), short: weekday(i), long: weekday(i) }))} />
              </section>
            )}
            <section className="board is-wide">
              <h2>{t.months}</h2>
              <Columns items={data.months.map((m) => {
                const date = `${m.month}-15T12:00:00Z`;
                return { key: m.month, value: m.spent, text: f.money(m.spent), short: f.monthShort(date), long: f.monthLong(date) };
              })} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
