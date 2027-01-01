import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import fr from "./content/fr.js";
import en from "./content/en.js";
import ar from "./content/ar.js";
import { LANGS, PRICES, SITE, UNLISTED, pathFor, routes } from "./site.js";

export { routes, SITE, LANGS, UNLISTED, pathFor };
export const content = { fr, en, ar };

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function render({ page, lang }) {
  const t = content[lang];
  const html = renderToString(<App page={page} lang={lang} t={t} />);
  const [title, description] = page === "notFound" ? [`${t.notFound[0]} | Order Craft`, ""] : t.meta[page];
  const head = [`<title>${esc(title)}</title>`];
  if (page === "notFound") return { html, head: head.concat('<meta name="robots" content="noindex" />').join("\n    ") };

  if (UNLISTED.includes(page)) head.push('<meta name="robots" content="noindex" />');

  const abs = (p) => SITE.url + p;
  head.push(
    `<meta name="description" content="${esc(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Order Craft" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:locale" content="${LANGS[lang].og}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  );
  // Canonical, alternate and share-image tags need absolute addresses, so they wait for VITE_SITE_URL.
  if (SITE.url) {
    head.push(
      `<link rel="canonical" href="${abs(pathFor(page, lang))}" />`,
      ...Object.keys(LANGS).map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(pathFor(page, l))}" />`),
      `<link rel="alternate" hreflang="x-default" href="${abs(pathFor(page, "fr"))}" />`,
      `<meta property="og:url" content="${abs(pathFor(page, lang))}" />`,
      `<meta property="og:image" content="${abs(`/brand/share-${lang}.jpg`)}" />`,
    );
  }
  if (page === "home") {
    const ld = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Order Craft",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: lang,
      description,
      offers: { "@type": "Offer", price: PRICES.monthly, priceCurrency: "TND" },
    };
    head.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`);
  }
  return { html, head: head.join("\n    ") };
}
