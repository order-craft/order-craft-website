import { useState } from "react";
import { DISHES, pathFor } from "../site.js";
import { DishMedia } from "./Media.jsx";

// The printed menu: every dish with a screen can be tapped to see it.
const HOME = { guest: ["menu", "call"], team: ["board", "pay", "avail"], owner: ["sales", "products", "stock"] };

export default function Carte({ lang, t }) {
  const [active, setActive] = useState(["guest", "menu"]);
  const [course, key] = active;
  const [name, , , text] = t.carte.items[key];
  return (
    <section className="carte" aria-labelledby="carte-title">
      <div className="wrap carte-grid">
        <div className="menu-card">
          <h2 id="carte-title">{t.carte.title}</h2>
          <p className="menu-lead">{t.carte.lead}</p>
          {Object.entries(HOME).map(([c, keys]) => (
            <div className="course" key={c}>
              <h3><em>{t.carte.courses[c][0]}</em><span>{t.carte.courses[c][1]}</span></h3>
              <ul>
                {keys.map((k) => {
                  const [title, sub, price] = t.carte.items[k];
                  return (
                    <li key={k}>
                      <button type="button" className="dish" aria-pressed={k === key} onClick={() => setActive([c, k])}>
                        <strong>{title}</strong>
                        <span className="dish-line"><em>{sub}</em><i aria-hidden="true" /><b>{price}</b></span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <a className="link" href={pathFor("features", lang)}>{t.ui.allFeatures}</a>
        </div>
        <div className="plate" aria-live="polite">
          <div className="plate-media" key={key}><DishMedia dish={DISHES[course][key]} lang={lang} t={t} label={name} /></div>
          <div className="plate-text"><h3>{name}</h3><p>{text}</p></div>
        </div>
      </div>
    </section>
  );
}
