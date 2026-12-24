import { DISHES } from "../site.js";
import { DishMedia } from "../components/Media.jsx";
import { Cta } from "../components/Sections.jsx";

export default function Features({ lang, t }) {
  return (
    <>
      <div className="page-head"><div className="wrap">
        <h1>{t.featuresPage.title}</h1>
        <p className="lead">{t.featuresPage.lead}</p>
        <nav className="course-nav">{Object.keys(DISHES).map((c) => <a key={c} href={`#${c}`}><em>{t.carte.courses[c][0]}</em>{t.carte.courses[c][1]}</a>)}</nav>
      </div></div>
      {Object.entries(DISHES).map(([course, dishes]) => (
        <section className={`service service-${course}`} id={course} key={course}>
          <div className="wrap">
            <h2><em>{t.carte.courses[course][0]}</em>{t.carte.courses[course][1]}</h2>
            <div className="service-grid">
              {Object.entries(dishes).map(([key, dish]) => {
                const [name, sub, price, text] = t.carte.items[key];
                return (
                  <article key={key} className={dish ? `serving serving-${dish.kind}` : "serving serving-text"}>
                    <div className="serving-copy">
                      <h3>{name}</h3>
                      <p className="dish-line"><em>{sub}</em><i aria-hidden="true" /><b>{price}</b></p>
                      <p>{text}</p>
                    </div>
                    {dish && <DishMedia dish={dish} lang={lang} t={t} label={name} />}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ))}
      <Cta lang={lang} t={t} />
    </>
  );
}
