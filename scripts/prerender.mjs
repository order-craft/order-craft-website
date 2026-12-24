// Writes one ready-made HTML file per page and language into dist/.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const { render, routes, SITE, LANGS, pathFor } = await import(path.join(root, "dist-ssr/entry-server.js"));
const template = await readFile(path.join(dist, "index.html"), "utf8");

const page = (route) => {
  const { html, head } = render(route);
  const { dir } = LANGS[route.lang];
  return template
    .replace('<html lang="fr" dir="ltr">', `<html lang="${route.lang}" dir="${dir}">`)
    .replace("<!--head-->", () => head)
    .replace("<!--app-->", () => html)
    .replace("</body>", () => `<script>window.__ROUTE__=${JSON.stringify({ page: route.page, lang: route.lang })}</script></body>`);
};

for (const route of routes) {
  const file = path.join(dist, route.path, "index.html");
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, page(route));
}
await writeFile(path.join(dist, "404.html"), page({ page: "notFound", lang: "fr" }));

let robots = "User-agent: *\nAllow: /\n";
if (SITE.url) {
  const urls = routes.map(({ page: p, path: loc }) => {
    const alt = Object.keys(LANGS).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE.url}${pathFor(p, l)}"/>`).join("");
    return `<url><loc>${SITE.url}${loc}</loc>${alt}</url>`;
  });
  await writeFile(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join("")}</urlset>\n`);
  robots += `Sitemap: ${SITE.url}/sitemap.xml\n`;
} else {
  console.warn("VITE_SITE_URL is not set: canonical links, share images and sitemap.xml were left out.");
}
await writeFile(path.join(dist, "robots.txt"), robots);
await rm(path.join(dist, ".vite"), { recursive: true, force: true });
await rm(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log(`Prerendered ${routes.length} pages and 404.html`);
