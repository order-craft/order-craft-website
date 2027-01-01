// Serves dist/ the way Netlify does: with the headers of dist/_headers and 404.html.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const dist = path.resolve(import.meta.dirname, "../dist");
const types = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", json: "application/json", png: "image/png", jpg: "image/jpeg", webp: "image/webp", woff2: "font/woff2", mp4: "video/mp4", vtt: "text/vtt", webmanifest: "application/manifest+json" };

export async function serve(port) {
  const headers = Object.fromEntries((await readFile(path.join(dist, "_headers"), "utf8")).split("\n").filter((l) => l.startsWith("  ")).map((l) => {
    const at = l.indexOf(":");
    return [l.slice(0, at).trim(), l.slice(at + 1).trim()];
  }));
  const server = createServer(async (req, res) => {
    let file = path.join(dist, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(dist)) return res.writeHead(400).end();
    if (file.endsWith(path.sep) || file === dist) file = path.join(file, "index.html");
    const body = await readFile(file).catch(() => null);
    const type = types[path.extname(file).slice(1)] || "application/octet-stream";
    res.writeHead(body ? 200 : 404, { ...headers, "Content-Type": body ? type : types.html });
    return res.end(body ?? (await readFile(path.join(dist, "404.html"))));
  });
  await new Promise((done) => server.listen(port, "127.0.0.1", done));
  return server;
}

if (process.argv[1] === import.meta.filename) {
  const port = Number(process.env.PORT || 4180);
  await serve(port);
  console.log(`http://localhost:${port}`);
}
