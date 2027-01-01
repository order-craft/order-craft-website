import { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";
import Post from "./Post.jsx";
import { Avatar, Loading, More, Problem, formatters, useAccount, usePages } from "./ui.jsx";

const KINDS = ["", "event", "offer", "news"];

function Upcoming() {
  const { t, lang } = useAccount();
  const f = formatters(lang);
  const [events, setEvents] = useState(null);
  useEffect(() => {
    api("GET", "/customer/events").then((r) => setEvents(r.posts), () => setEvents([]));
  }, []);
  return (
    <aside className="upcoming" aria-labelledby="upcoming">
      <h2 id="upcoming">{t.comingUp}</h2>
      {events?.length === 0 && <p>{t.noEvents}</p>}
      <ul>
        {events?.slice(0, 5).map((e) => (
          <li key={e.id}>
            <a href={`#/post/${e.id}`}>
              <span className="leaf"><b>{f.dayNumber(e.eventStart)}</b>{f.monthShort(e.eventStart)}</span>
              <span><strong dir="auto">{e.title || e.text.slice(0, 60)}</strong><small><bdi>{e.place.name}</bdi> · {f.time(e.eventStart)}</small></span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default function News({ placeId }) {
  const { t, me } = useAccount();
  const [kind, setKind] = useState("");
  const [place, setPlace] = useState(null);
  useEffect(() => {
    setPlace(null);
    if (!placeId) return undefined;
    let here = true;
    api("GET", `/customer/places/${encodeURIComponent(placeId)}`).then((r) => here && setPlace(r.place), () => {});
    return () => { here = false; };
  }, [placeId]);

  const query = new URLSearchParams({ limit: 10, ...(kind && { kind }), ...(placeId && { place: placeId }) });
  const pages = usePages(`/customer/feed?${query}`, "posts");
  const change = useMemo(() => (post) => pages.update((items) => items.map((p) => (p.id === post.id ? post : p))), []);

  return (
    <div className="news">
      <div className="feed">
        {placeId ? (
          <header className="place-head">
            {place && <Avatar {...place} size="big" />}
            <div><h1 dir="auto">{place?.name || "\u00a0"}</h1><p dir="auto">{place?.address}</p></div>
            <a className="link" href="#/news">{t.allPlaces}</a>
          </header>
        ) : <h1 className="hello">{t.hello.split("{name}")[0]}<bdi>{me.fullName.split(" ")[0]}</bdi>{t.hello.split("{name}")[1]}</h1>}
        <div className="chips" role="group" aria-label={t.news}>
          {KINDS.map((k) => (
            <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{k ? t[`kinds_${k}`] : t.kindAll}</button>
          ))}
        </div>
        {pages.items === null && !pages.error && <Loading />}
        {pages.items === null && pages.error && <Problem error={pages.error} retry={pages.retry} />}
        {pages.items?.length === 0 && <div className="empty"><h2>{t.emptyFeed}</h2><p>{t.emptyFeedBody}</p></div>}
        {pages.items?.map((post) => <Post key={post.id} post={post} onChange={change} />)}
        <More pages={pages} />
      </div>
      <Upcoming />
    </div>
  );
}

export function OnePost({ id }) {
  const { t } = useAccount();
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);
  const load = () => {
    setError(null);
    api("GET", `/customer/posts/${encodeURIComponent(id)}`).then((r) => setPost(r.post), setError);
  };
  useEffect(load, [id]);
  return (
    <div className="news">
      <div className="feed">
        <a className="link back" href="#/news">{t.backToNews}</a>
        {error && (["NOT_FOUND", "INVALID_INPUT"].includes(error.code) ? <div className="empty"><h1>{t.postGone}</h1></div> : <Problem error={error} retry={load} />)}
        {!post && !error && <Loading rows={1} />}
        {post && <Post post={post} onChange={setPost} open />}
      </div>
      <Upcoming />
    </div>
  );
}
