import { pathFor } from "../site.js";

export default function NotFound({ lang, t }) {
  return (
    <div className="page-head missing"><div className="wrap">
      <img src="/media/hero-cloche.webp" alt="" width="1600" height="900" />
      <h1>{t.notFound[0]}</h1>
      <a className="btn btn-green" href={pathFor("home", lang)}>{t.notFound[1]}</a>
    </div></div>
  );
}
