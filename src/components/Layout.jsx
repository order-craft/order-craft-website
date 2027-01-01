import { useEffect, useRef, useState } from "react";
import { LANGS, PAGES, SITE, pathFor, waLink } from "../site.js";
import { Mail, Person, Phone, WhatsApp } from "./Icons.jsx";

function LanguageSwitch({ page, lang, label }) {
  const target = page in PAGES ? page : "home";
  return (
    <nav className="langs" aria-label={label}>
      {Object.entries(LANGS).map(([code, l]) => (
        <a
          key={code}
          href={pathFor(target, code)}
          lang={code}
          hrefLang={code}
          aria-label={l.label}
          aria-current={code === lang ? "true" : undefined}
          onClick={(e) => {
            localStorage.setItem("oc-lang", code);
            e.currentTarget.hash = location.hash; // stay on the same post or tab
          }}
        >
          {l.short}
        </a>
      ))}
    </nav>
  );
}

// The root address is French. Visitors whose browser prefers Arabic or English get an offer, never a redirect.
const OFFERS = {
  en: ["This site is available in English.", "Switch to English"],
  ar: ["هذا الموقع متوفّر بالعربية.", "التحويل إلى العربية"],
};

function LanguageOffer({ page, lang }) {
  const [offer, setOffer] = useState(null);
  useEffect(() => {
    if (lang !== "fr" || !(page in PAGES) || localStorage.getItem("oc-lang")) return;
    const wanted = (navigator.languages || [navigator.language]).map((l) => l.slice(0, 2)).find((l) => l in LANGS);
    if (wanted && wanted !== "fr") setOffer(wanted);
  }, [lang, page]);
  if (!offer) return null;
  const keep = (code) => localStorage.setItem("oc-lang", code);
  return (
    <div className="offer" lang={offer} dir={LANGS[offer].dir}>
      <span>{OFFERS[offer][0]}</span>
      <a href={pathFor(page, offer)} onClick={() => keep(offer)}>{OFFERS[offer][1]}</a>
      <button type="button" lang="fr" onClick={() => { keep("fr"); setOffer(null); }}>Rester en français</button>
    </div>
  );
}

function AccountLink({ page, lang, t }) {
  const [known, setKnown] = useState(false);
  useEffect(() => {
    const look = () => setKnown(!!localStorage.getItem("oc-session"));
    look();
    addEventListener("oc-session-changed", look);
    return () => removeEventListener("oc-session-changed", look);
  }, []);
  return (
    <a className="header-account" href={pathFor("account", lang)} aria-current={page === "account" ? "page" : undefined}>
      <Person /><span>{known ? t.ui.nav.account : t.ui.signIn}</span>
    </a>
  );
}

function Header({ page, lang, t }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);
  const links = ["features", "pricing", "about", "contact"];
  return (
    <header className="header">
      <div className="wrap header-row">
        <a className="brand" href={pathFor("home", lang)}>
          <img src="/brand/logo-gold.webp" alt="" width="809" height="842" />
          <span>Order Craft</span>
        </a>
        <nav id="site-nav" className={open ? "nav is-open" : "nav"}>
          {links.map((p) => (
            <a key={p} href={pathFor(p, lang)} aria-current={p === page ? "page" : undefined}>{t.ui.nav[p]}</a>
          ))}
          {SITE.loginUrl && <a href={SITE.loginUrl}>{t.ui.login}</a>}
        </nav>
        <LanguageSwitch page={page} lang={lang} label={t.ui.language} />
        <AccountLink page={page} lang={lang} t={t} />
        <a className="btn btn-gold header-cta" href={pathFor("contact", lang)}>{t.ui.demo}</a>
        <button ref={toggle} type="button" className="burger" aria-expanded={open} aria-controls="site-nav" aria-label={open ? t.ui.menuClose : t.ui.menuOpen} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
    </header>
  );
}

function Footer({ lang, t }) {
  return (
    <footer className="footer">
      <div className="floor" aria-hidden="true" />
      <div className="wrap footer-grid">
        <div>
          <img className="footer-logo" src="/brand/logo-gold.webp" alt="Order Craft" width="809" height="842" loading="lazy" />
          <p>{t.footer.line}</p>
        </div>
        <nav aria-label={t.ui.nav.home}>
          {Object.keys(PAGES).map((p) => <a key={p} href={pathFor(p, lang)}>{t.ui.nav[p]}</a>)}
        </nav>
        <address>
          <a href={SITE.phoneHref}><Phone /><bdi dir="ltr">{SITE.phoneDisplay}</bdi></a>
          <a href={waLink(t.ui.waText)}><WhatsApp />{t.ui.whatsapp}</a>
          <a href={`mailto:${SITE.email}`}><Mail /><bdi dir="ltr">{SITE.email}</bdi></a>
          <span>{t.about.where}</span>
        </address>
      </div>
      <p className="wrap legal">© {new Date().getFullYear()} Order Craft. {t.footer.rights}</p>
    </footer>
  );
}

export default function Layout({ page, lang, t, children }) {
  return (
    <>
      <a className="skip" href="#main">{t.ui.skip}</a>
      <LanguageOffer page={page} lang={lang} />
      <Header page={page} lang={lang} t={t} />
      <main id="main">{children}</main>
      <Footer lang={lang} t={t} />
    </>
  );
}
