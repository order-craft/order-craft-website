import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App.jsx";
import { matchRoute } from "./site.js";

const loaders = {
  fr: () => import("./content/fr.js"),
  en: () => import("./content/en.js"),
  ar: () => import("./content/ar.js"),
};

const root = document.getElementById("root");
const route = (root.dataset.page && { page: root.dataset.page, lang: root.dataset.lang }) || matchRoute(location.pathname) || { page: "notFound", lang: "fr" };

loaders[route.lang]().then(({ default: t }) => {
  const app = <App page={route.page} lang={route.lang} t={t} />;
  if (root.firstElementChild) hydrateRoot(root, app);
  else {
    document.documentElement.lang = route.lang;
    document.documentElement.dir = route.lang === "ar" ? "rtl" : "ltr";
    createRoot(root).render(app);
  }
});
