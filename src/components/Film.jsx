import { useRef, useState } from "react";
import { Play } from "./Icons.jsx";

function Player({ name, title, label, vertical, lang, t }) {
  const [on, setOn] = useState(false);
  const video = useRef(null);
  const start = () => {
    setOn(true);
    requestAnimationFrame(() => { video.current.focus(); video.current.play().catch(() => {}); });
  };
  const base = `/media/film/${name}`;
  const subtitles = lang === "fr" ? ["fr"] : [lang, "fr"];
  return (
    <div className={vertical ? "film film-tall" : "film"}>
      <video ref={video} controls={on} playsInline preload="none" poster={`${base}.webp`} src={`${base}.mp4`} width={vertical ? 720 : 1280} height={vertical ? 1280 : 720} aria-label={title}>
        {subtitles.map((l, i) => (
          <track key={l} kind="captions" srcLang={l} label={{ fr: "Français", en: "English", ar: "العربية" }[l]} src={`${base}.${l}.vtt`} default={i === 0 && l !== "fr"} />
        ))}
      </video>
      {!on && <button type="button" className="film-play" onClick={start} aria-label={`${t.ui.play} : ${title}`}><span><Play /></span>{label}</button>}
    </div>
  );
}

export default function Film({ lang, t }) {
  const f = t.film;
  return (
    <section className="films" id="film" aria-labelledby="film-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="film-title">{f.title}</h2>
          <p className="lead">{f.lead}</p>
        </div>
        <Player name="nouvelle-carte" title={f.title} lang={lang} t={t} />
        <div className="shorts">
          <h3>{f.shorts}</h3>
          <figure><Player vertical name="la-barbe" title={f.beard[0]} lang={lang} t={t} /><figcaption><strong><bdi>{f.beard[0]}</bdi></strong>{f.beard[1]}</figcaption></figure>
          <figure><Player vertical name="sur-un-plateau" title={f.tray[0]} lang={lang} t={t} /><figcaption><strong><bdi>{f.tray[0]}</bdi></strong>{f.tray[1]}</figcaption></figure>
        </div>
      </div>
    </section>
  );
}
