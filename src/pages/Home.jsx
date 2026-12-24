import Hero from "../components/Hero.jsx";
import LiveService from "../components/LiveService.jsx";
import Carte from "../components/Carte.jsx";
import Film from "../components/Film.jsx";
import { Cta, Faq, Figures, Start } from "../components/Sections.jsx";

export default function Home(props) {
  return (
    <>
      <Hero {...props} />
      <LiveService {...props} />
      <Carte {...props} />
      <Figures {...props} />
      <Film {...props} />
      <Start {...props} />
      <Faq {...props} />
      <Cta {...props} />
    </>
  );
}
