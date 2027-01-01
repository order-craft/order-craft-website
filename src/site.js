// Everything that is a fact about the business lives here, once.
export const SITE = {
  name: "Order Craft",
  phoneDisplay: "+216 21 409 809",
  phoneHref: "tel:+21621409809",
  whatsapp: "21621409809",
  email: "ordercraft2025@gmail.com",
  // Set at build time once the domain is known, e.g. VITE_SITE_URL=https://example.com npm run build
  url: (import.meta.env?.VITE_SITE_URL || "").replace(/\/$/, ""),
  // The Order Craft backend: accounts, news and orders.
  apiUrl: (import.meta.env?.VITE_API_URL || "https://order-craft-backend-1.onrender.com").replace(/\/$/, ""),
  // Public address of the venue dashboard. The "Log in" link shows only when this is set.
  loginUrl: import.meta.env?.VITE_LOGIN_URL || "",
};

// Prices in Tunisian dinars. The calculator and every price on the site read from here.
export const PRICES = { rate: 0.04, monthly: 240, yearly: 2640, setup: 300 };

export const LANGS = {
  fr: { label: "Français", short: "FR", dir: "ltr", locale: "fr-TN", og: "fr_TN", prefix: "/" },
  // Thousands get a space in Arabic too: a dot would read as millimes (4.000 = four dinars).
  ar: { label: "العربية", short: "ع", dir: "rtl", locale: "fr-TN", og: "ar_TN", prefix: "/ar/" },
  en: { label: "English", short: "EN", dir: "ltr", locale: "en-GB", og: "en_GB", prefix: "/en/" },
};

export const PAGES = {
  home: { fr: "", ar: "", en: "" },
  features: { fr: "fonctionnalites/", ar: "features/", en: "features/" },
  pricing: { fr: "tarifs/", ar: "pricing/", en: "pricing/" },
  about: { fr: "a-propos/", ar: "about/", en: "about/" },
  contact: { fr: "contact/", ar: "contact/", en: "contact/" },
  account: { fr: "compte/", ar: "account/", en: "account/" },
};

// Private to each person, so search engines leave it out.
export const UNLISTED = ["account"];

export const pathFor = (page, lang) => LANGS[lang].prefix + PAGES[page][lang];

export const routes = Object.keys(PAGES).flatMap((page) =>
  Object.keys(LANGS).map((lang) => ({ page, lang, path: pathFor(page, lang) })),
);

export const matchRoute = (pathname) => {
  const p = pathname.replace(/index\.html$/, "").replace(/\/?$/, "/");
  return routes.find((r) => r.path === p) || null;
};

// The app itself speaks French and English, so Arabic pages show the French screens.
export const mediaLang = (lang) => (lang === "en" ? "en" : "fr");

export const waLink = (text) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

// Seconds in the live-*.mp4 clips where each of the four steps begins.
export const LIVE_STEPS = { fr: [0, 9.4, 13.7, 20.8], en: [0, 9.6, 14, 21.2] };

// What illustrates each dish on the menu. "phone" clips are shown in a phone, the rest on a screen.
export const DISHES = {
  guest: {
    menu: { kind: "phone", clip: "menu-guest" },
    note: null,
    call: { kind: "phone", clip: "call-guest" },
    rate: null,
  },
  team: {
    board: { kind: "screen", clip: "live-dash" },
    roles: { kind: "screen", still: "users" },
    pay: { kind: "screen", clip: "pay-dash" },
    avail: { kind: "screen", still: "avail" },
  },
  owner: {
    sales: { kind: "screen", still: "sales" },
    products: { kind: "screen", still: "products" },
    stock: { kind: "screen", still: "recipes" },
    staff: { kind: "screen", still: "staff" },
    receipt: { kind: "screen", still: "receipt" },
  },
};
