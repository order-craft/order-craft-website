import { useEffect, useState } from "react";
import { api } from "./api.js";
import { PlacesNav } from "./Places.jsx";
import { Avatar, Loading, More, Problem, errorText, fill, formatters, useAccount, usePages } from "./ui.jsx";

const CODE_LASTS = 5 * 60 * 1000;

/** A short code for the waiter, who then uses the points for this customer. */
function Code() {
  const { t } = useAccount();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!code) return undefined;
    const timer = setTimeout(() => setCode(""), CODE_LASTS);
    return () => clearTimeout(timer);
  }, [code]);
  const show = async () => {
    setBusy(true);
    setError(null);
    try {
      setCode((await api("POST", "/customer/loyalty/code")).code);
    } catch (err) {
      setError(err);
    }
    setBusy(false);
  };
  return (
    <div className="points-code">
      <p>{code ? t.codeShown : t.pointsUse}</p>
      {code
        ? <output dir="ltr">{code.slice(0, 3)} {code.slice(3)}</output>
        : <button type="button" className="btn btn-green" disabled={busy} onClick={show}>{t.showCode}</button>}
      {error && <p role="alert">{errorText(t, error)}</p>}
    </div>
  );
}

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
      {accounts?.some((a) => a.active && a.points > 0) && <Code />}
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
