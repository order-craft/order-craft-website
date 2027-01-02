import { useEffect, useRef, useState } from "react";
import { api, safeUrl } from "./api.js";
import { PinIcon, StarIcon } from "./icons.jsx";
import News from "./News.jsx";
import { BookTable } from "./Tables.jsx";
import { Avatar, Loading, More, Problem, fill, formatters, useAccount, usePages } from "./ui.jsx";

const VIEWS = ["places", "tables", "points"];

/** The three views of the cafés tab: who is there, the customer's tables and their points. */
export function PlacesNav({ view }) {
  const { t } = useAccount();
  return (
    <nav className="chips" aria-label={t.places}>
      {VIEWS.map((v) => <a key={v} href={`#/${v}`} aria-current={v === view ? "page" : undefined}>{t[`v_${v}`]}</a>)}
    </nav>
  );
}

export default function Places() {
  const { t, lang } = useAccount();
  const f = formatters(lang);
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQ(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);
  const pages = usePages(`/customer/places${q ? `?${new URLSearchParams({ q })}` : ""}`, "places", "page");
  return (
    <div className="narrow">
      <h1>{t.placesTitle}</h1>
      <PlacesNav view="places" />
      <div className="field search">
        <label className="sr" htmlFor="q">{t.searchPlaces}</label>
        <input id="q" type="search" placeholder={t.searchPlaces} value={typed} maxLength={60} autoComplete="off" onChange={(e) => setTyped(e.target.value)} />
      </div>
      {pages.items === null && (pages.error ? <Problem error={pages.error} retry={pages.retry} /> : <Loading />)}
      {pages.items?.length === 0 && <div className="empty"><h2>{q ? t.noPlaceFound : t.emptyPlaces}</h2></div>}
      <ul className="places">
        {pages.items?.map((p) => (
          <li key={p.id}>
            <a className="place-card" href={`#/place/${p.id}`}>
              <Avatar {...p} size="big" />
              <span>
                <strong dir="auto">{p.name}</strong>
                {p.address && <small dir="auto">{p.address}</small>}
                <span className="tags">
                  {p.takesRequests && <span className="state is-paid">{t.takesRequests}</span>}
                  {p.loyalty && <span className="state">{fill(t.yourPoints, { n: f.count(p.loyalty.points) })}</span>}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <More pages={pages} />
    </div>
  );
}

function Dish({ dish, points }) {
  const { t, lang } = useAccount();
  const f = formatters(lang);
  const [broken, setBroken] = useState(false);
  const src = !broken && safeUrl(dish.img);
  return (
    <li className={`dish ${dish.available ? "" : "is-gone"}`}>
      {src && <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} />}
      <div>
        <p className="dish-line">
          <strong dir="auto">{dish.name}</strong><i />
          {dish.fullPrice != null && <s><span className="sr">{t.before} </span>{f.money(dish.fullPrice)}</s>}
          <b>{f.money(dish.price)}</b>
        </p>
        {dish.description && <p className="quiet" dir="auto">{dish.description}</p>}
        <p className="tags">
          {!dish.available && <span className="state is-off">{t.notAvailable}</span>}
          {dish.rating && <span className="stars-small"><StarIcon /><span className="sr">{t.rating} </span>{f.decimal(dish.rating.stars)} ({f.count(dish.rating.count)})</span>}
          {dish.earn > 0 && <span className="earn">{fill(t.earns, { n: f.count(dish.earn) })}</span>}
          {dish.cost != null && <span className={`state ${points >= dish.cost ? "is-paid" : ""}`}>{fill(t.costs, { n: f.count(dish.cost) })}</span>}
        </p>
      </div>
    </li>
  );
}

function PlaceMenu({ menu }) {
  const { t } = useAccount();
  const headings = useRef({});
  if (!menu.sections.length) return <div className="empty"><h2>{t.emptyMenu}</h2></div>;
  return (
    <>
      {menu.sections.length > 1 && (
        <div className="chips jump" role="group" aria-label={t.menu}>
          {menu.sections.map((s) => (
            <button key={s.id} type="button" onClick={() => { headings.current[s.id].scrollIntoView(); headings.current[s.id].focus({ preventScroll: true }); }}><bdi>{s.name}</bdi></button>
          ))}
        </div>
      )}
      <div className="menu-card place-menu">
        {menu.sections.map((s) => (
          <section key={s.id}>
            <h2 ref={(node) => { headings.current[s.id] = node; }} tabIndex={-1}><em dir="auto">{s.name}</em></h2>
            {s.categories.map((c) => (
              <div key={c.id}>
                <h3 dir="auto">{c.name}</h3>
                <ul>{c.products.map((p) => <Dish key={p.id} dish={p} points={menu.loyalty?.points ?? -1} />)}</ul>
              </div>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

/** One café: its menu, its news, a table request and the customer's points there. */
export function PlacePage({ id, sub }) {
  const { t, lang } = useAccount();
  const f = formatters(lang);
  const [menu, setMenu] = useState(null);
  const [error, setError] = useState(null);
  const [booking, setBooking] = useState(false);
  const run = useRef(0);
  const load = () => {
    const mine = ++run.current;
    setMenu(null);
    setError(null);
    api("GET", `/customer/places/${encodeURIComponent(id)}/menu`).then((r) => mine === run.current && setMenu(r), (e) => mine === run.current && setError(e));
  };
  useEffect(() => {
    load();
    return () => { run.current++; };
  }, [id]);

  const news = sub === "news";
  if (error) return <div className="narrow"><a className="link back" href="#/places">{t.allPlaces}</a><Problem error={error} retry={error.code === "NOT_FOUND" ? undefined : load} /></div>;
  return (
    <div className="narrow">
      <a className="link back" href="#/places">{t.allPlaces}</a>
      <header className="place-head">
        {menu && <Avatar {...menu.place} size="big" />}
        <div><h1 dir="auto">{menu?.place.name || "\u00a0"}</h1>{menu?.place.address && <p dir="auto" className="with-icon"><PinIcon />{menu.place.address}</p>}</div>
        {menu?.requests && <button type="button" className="btn btn-green" onClick={() => setBooking(true)}>{t.askTable}</button>}
      </header>
      {menu?.loyalty && <p className="points-line"><b>{fill(t.yourPoints, { n: f.count(menu.loyalty.points) })}</b> {t.pointsHint}</p>}
      <nav className="chips" aria-label={menu?.place.name || t.places}>
        <a href={`#/place/${id}`} aria-current={news ? undefined : "page"}>{t.menu}</a>
        <a href={`#/place/${id}/news`} aria-current={news ? "page" : undefined}>{t.news}</a>
      </nav>
      {news ? <News placeId={id} /> : menu ? <PlaceMenu menu={menu} /> : <Loading />}
      {booking && <BookTable place={menu.place} maxParty={menu.requests.maxParty} onClose={() => setBooking(false)} />}
    </div>
  );
}
