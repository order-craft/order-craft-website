import { useEffect, useRef, useState } from "react";
import { mediaLang } from "../site.js";
import { Pause, Play } from "./Icons.jsx";

export const mediaPath = (lang, name) => `/media/${mediaLang(lang)}/${name}`;

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Calls back with true while the element is on screen.
export function useOnScreen(ref, onChange, threshold = 0.35) {
  const cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => cb.current(e.isIntersecting), { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, threshold]);
}

// Silent loop that only downloads and plays while visible, with a pause button.
export function Clip({ lang, name, label, t, width, height }) {
  const video = useRef(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  useOnScreen(video, (visible) => {
    if (visible && !stopped.current && !reducedMotion()) video.current.play().catch(() => {});
    else video.current?.pause();
  });
  const toggle = () => {
    const v = video.current;
    stopped.current = !v.paused;
    if (v.paused) v.play();
    else v.pause();
  };
  return (
    <div className="clip">
      <video
        ref={video} muted loop playsInline preload="none" width={width} height={height} aria-label={label}
        poster={mediaPath(lang, `${name}.webp`)} src={mediaPath(lang, `${name}.mp4`)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      />
      <button type="button" className="clip-toggle" onClick={toggle} aria-label={playing ? t.ui.pause : t.ui.play}>
        {playing ? <Pause /> : <Play />}
      </button>
    </div>
  );
}

export function DishMedia({ dish, lang, t, label }) {
  const phone = dish.kind === "phone";
  return (
    <div className={phone ? "phone" : "screen"} dir="ltr">
      {dish.clip ? (
        <Clip lang={lang} t={t} name={dish.clip} label={label} width={phone ? 600 : 1440} height={phone ? 1298 : 900} />
      ) : (
        <img src={mediaPath(lang, `${dish.still}.webp`)} alt={label} loading="lazy" />
      )}
    </div>
  );
}
