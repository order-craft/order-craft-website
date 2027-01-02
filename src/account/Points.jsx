import { useEffect, useState } from "react";
import { api } from "./api.js";
import { ScanIcon } from "./icons.jsx";
import { PlacesNav } from "./Places.jsx";
import { Avatar, Loading, More, Problem, fill, formatters, useAccount, usePages } from "./ui.jsx";

function Card({ account }) {
  const { t, lang } = useAccount();
  const f = formatters(lang);
  const { place, points, rewards, active } = account;
  return (
    <li className="order">
      <header>
        <Avatar {...place} />
        <div><h2><a href={`#/place/${place.id}`}><bdi>{place.name}</bdi></a></h2>{!active && <p>{t.pointsPaused}</p>}</div>
        <b className="big-points">{fill(t.pts, { n: f.count(points) })}</b>
      </header>
      {active && rewards.length > 0 && (
        <ul className="rewards">
          {rewards.map((r) => {
            const ready = points >= r.cost;
            return (
              <li key={r.id}>
                <span><bdi>{r.name}</bdi></span>
                <span className={`state ${ready ? "is-paid" : ""}`}>{ready ? t.rewardReady : fill(t.missing, { n: f.count(r.cost - points) })}</span>
                <span className="rank-bar"><i style={{ width: `${Math.max(0, Math.min(1, points / r.cost)) * 100}%` }} /></span>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

export default function Points() {
  const { t, lang } = useAccount();
  const f = formatters(lang);
  const [accounts, setAccounts] = useState(null);
  const [error, setError] = useState(null);
  const pages = usePages("/customer/loyalty?limit=15", "history");
  const load = () => {
    setError(null);
    api("GET", "/customer/loyalty?limit=1").then((r) => setAccounts(r.accounts), setError);
  };
  useEffect(load, []);
  return (
    <div className="narrow">
      <h1>{t.pointsTitle}</h1>
      <PlacesNav view="points" />
      <p className="scan-hint"><ScanIcon /><span>{t.pointsUse}</span></p>
      {!accounts && (error ? <Problem error={error} retry={load} /> : <Loading />)}
      {accounts?.length === 0 && <div className="empty"><h2>{t.emptyPoints}</h2><p>{t.emptyPointsBody}</p></div>}
      <ul className="orders">{accounts?.map((a) => <Card key={a.place.id} account={a} />)}</ul>
      {pages.items?.length > 0 && (
        <section className="board">
          <h2>{t.pointsHistory}</h2>
          <ul className="ranking">
            {pages.items.map((h) => (
              <li key={h.id}>
                <span>{h.kind === "reward" ? <bdi>{h.product || t.k_reward}</bdi> : t[`k_${h.kind}`]}<small><bdi>{h.place}</bdi> · {f.day(h.date)}</small></span>
                <b className={h.points < 0 ? "is-spent" : "is-earned"} dir="ltr">{h.points > 0 ? "+" : "−"}{f.count(Math.abs(h.points))}</b>
              </li>
            ))}
          </ul>
        </section>
      )}
      <More pages={pages} />
    </div>
  );
}
