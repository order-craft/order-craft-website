import { Cta } from "../components/Sections.jsx";

export default function About({ lang, t }) {
  const a = t.about;
  return (
    <>
      <section className="about"><div className="wrap about-grid">
        <div>
          <h1>{a.title}</h1>
          {a.body.map((p) => <p key={p}>{p}</p>)}
        </div>
        <img src="/media/hero-cafe.webp" alt="" width="1600" height="900" />
      </div></section>
      <section className="team"><div className="wrap">
        <h2>{a.teamTitle}</h2>
        <ul>
          {a.team.map(([id, name, role]) => (
            <li key={id}><img src={`/media/team/${id}.webp`} alt="" width="480" height="480" loading="lazy" /><h3>{name}</h3><p>{role}</p></li>
          ))}
          <li className="where"><h3>{a.whereTitle}</h3><p>{a.where}</p></li>
        </ul>
      </div></section>
      <Cta lang={lang} t={t} />
    </>
  );
}
