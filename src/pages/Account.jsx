import { useEffect, useState } from "react";

const texts = {
  fr: () => import("../account/text/fr.js"),
  en: () => import("../account/text/en.js"),
  ar: () => import("../account/text/ar.js"),
};

// The account needs the visitor's session, so nothing of it is in the ready-made HTML.
export default function Account({ lang, t }) {
  const [ready, setReady] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    Promise.all([import("../account/Account.jsx"), texts[lang]()]).then(
      ([view, text]) => setReady({ View: view.default, t: text.default }),
      () => setFailed(true),
    );
  }, [lang]);
  if (ready) return <ready.View lang={lang} t={ready.t} />;
  return (
    <div className="wrap missing" aria-busy={!failed}>
      <h1 className="sr">{t.ui.nav.account}</h1>
      <noscript>{t.ui.needsScript}</noscript>
      {failed && <p className="page-note"><a className="link" href="">{t.ui.reload}</a></p>}
    </div>
  );
}
