import { useEffect, useRef, useState } from "react";
import { pathFor } from "../site.js";
import { reducedMotion } from "./Media.jsx";
import { Play } from "./Icons.jsx";

export default function Hero({ lang, t }) {
  const video = useRef(null);
  const [still, setStill] = useState(false);
  useEffect(() => {
    if (reducedMotion()) setStill(true);
    else video.current.play().catch(() => setStill(true));
  }, []);
  const replay = () => {
    if (still) return;
    video.current.currentTime = 0;
    video.current.play();
  };
  return (
    <section className="hero">
      <div className="hero-stage" onClick={replay}>
        {still ? (
          <img src="/media/hero-cafe.webp" alt={t.hero.alt} width="1600" height="900" />
        ) : (
          <video ref={video} muted playsInline preload="auto" poster="/media/hero-cloche.webp" src="/media/hero.mp4" width="1600" height="900" aria-label={t.hero.alt} />
        )}
      </div>
      <div className="wrap hero-copy">
        <h1>{t.hero.title.map((l) => <span key={l}>{l} </span>)}</h1>
        <p className="lead">{t.hero.lead}</p>
        <div className="actions">
          <a className="btn btn-green" href={pathFor("contact", lang)}>{t.ui.demo}</a>
          <a className="btn btn-line" href="#film"><Play />{t.hero.film}</a>
        </div>
      </div>
    </section>
  );
}
