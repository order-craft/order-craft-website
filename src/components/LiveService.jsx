import { useEffect, useRef, useState } from "react";
import { LIVE_STEPS, mediaLang } from "../site.js";
import { mediaPath, reducedMotion, useOnScreen } from "./Media.jsx";
import { Pause, Play } from "./Icons.jsx";

// Two clips cut from the same recording, kept in step: the guest's phone leads, the dashboard follows.
export default function LiveService({ lang, t }) {
  const starts = LIVE_STEPS[mediaLang(lang)];
  const stage = useRef(null);
  const guest = useRef(null);
  const dash = useRef(null);
  const stopped = useRef(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const play = () => Promise.all([guest.current.play(), dash.current.play()]).catch(() => {});
  const pause = () => { guest.current?.pause(); dash.current?.pause(); };

  useOnScreen(stage, (visible) => {
    if (visible && !stopped.current && !reducedMotion()) play();
    else pause();
  }, 0.25);

  useEffect(() => {
    const g = guest.current;
    const d = dash.current;
    const sync = () => {
      if (Math.abs(g.currentTime - d.currentTime) > 0.2) d.currentTime = g.currentTime;
      setStep(starts.findLastIndex((s) => g.currentTime >= s - 0.05));
    };
    const restart = () => { g.currentTime = 0; d.currentTime = 0; play(); };
    g.addEventListener("timeupdate", sync);
    g.addEventListener("seeked", sync);
    g.addEventListener("ended", restart);
    return () => {
      g.removeEventListener("timeupdate", sync);
      g.removeEventListener("seeked", sync);
      g.removeEventListener("ended", restart);
    };
  }, [starts]);

  const go = (i) => {
    guest.current.currentTime = starts[i];
    dash.current.currentTime = starts[i];
    setStep(i);
    stopped.current = false;
    play();
  };
  const toggle = () => {
    stopped.current = playing;
    if (playing) pause();
    else play();
  };

  return (
    <section className="live" aria-labelledby="live-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="live-title">{t.live.title}</h2>
          <p className="lead">{t.live.lead}</p>
        </div>
        <div className="live-stage" ref={stage} data-side={step < 2 ? "guest" : "team"}>
          <figure className="live-guest">
            <div className="phone" dir="ltr">
              <video ref={guest} muted playsInline preload="metadata" width="600" height="1298" poster={mediaPath(lang, "live-guest.webp")} src={mediaPath(lang, "live-guest.mp4")} aria-label={t.live.guest} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
            </div>
            <figcaption>{t.live.guest}</figcaption>
          </figure>
          <figure className="live-dash">
            <div className="screen" dir="ltr">
              <video ref={dash} muted playsInline preload="metadata" width="1600" height="1000" poster={mediaPath(lang, "live-dash.webp")} src={mediaPath(lang, "live-dash.mp4")} aria-label={t.live.dash} />
            </div>
            <figcaption>{t.live.dash}</figcaption>
          </figure>
        </div>
        <div className="live-bar">
          <button type="button" className="round" onClick={toggle} aria-label={playing ? t.ui.pause : t.ui.play}>{playing ? <Pause /> : <Play />}</button>
          <ol className="live-steps">
            {t.live.steps.map(([title, text], i) => (
              <li key={title}>
                <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <p className="fine">{t.ui.demoData}</p>
      </div>
    </section>
  );
}
