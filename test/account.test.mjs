// The built site in a real browser, with a stand-in for the backend.
// Usage: npm run build && npm test   (needs Google Chrome)
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";
import en from "../src/account/text/en.js";
import fr from "../src/account/text/fr.js";
import ar from "../src/account/text/ar.js";
import { LANGS, pathFor } from "../src/site.js";
import { serve } from "./serve.mjs";

const PORT = 4181;
const SITE = `http://localhost:${PORT}`;
const dist = path.resolve(import.meta.dirname, "../dist");
let server;
let browser;
before(async () => {
  server = await serve(PORT);
  browser = await chromium.launch({ channel: "chrome" });
});
after(async () => {
  await browser?.close();
  server?.close();
});

const place = { id: "a".repeat(24), name: "Café <b>Test</b>", logo: "javascript:alert(1)", address: "", color: "red;background:url(https://evil.test/x)" };
const post = {
  id: "b".repeat(24), kind: "event", title: "<img src=x onerror=alert(1)>", text: "<script>alert(1)</script>", place,
  media: [{ id: "1", type: "image", url: "javascript:alert(1)" }, { id: "2", type: "video", url: "data:text/html,<script>alert(1)</script>" }],
  eventStart: "2030-01-01T18:00:00Z", eventEnd: null, publishedAt: "2026-12-30T10:00:00Z", editedAt: null,
  commentsEnabled: true, commentCount: 0, reactions: { total: 0, counts: {}, mine: null },
};
const customer = { id: "c".repeat(24), fullName: "Test Person", email: "t@example.com", language: "en", emailVerified: true };
const months = Array.from({ length: 12 }, (_, i) => ({ month: `2026-${String(i + 1).padStart(2, "0")}`, spent: i * 10, orders: i }));

/** A page signed in (or not) whose backend answers from `answers`. */
const open = async ({ lang = "en", hash = "", signedIn = true, phone = false, answers = {} } = {}) => {
  const context = await browser.newContext({ viewport: phone ? { width: 360, height: 740 } : { width: 1280, height: 900 } });
  const problems = [];
  const sent = [];
  const all = {
    "GET /customer/me": { customer },
    "GET /customer/feed": { posts: [post], nextCursor: null },
    "GET /customer/events": { posts: [post] },
    "GET /customer/spending": { spent: 42.5, orders: 3, average: 14.167, previous: { spent: 20, orders: 1 }, placeCount: 1, places: [{ place, spent: 42.5, orders: 3 }], products: [{ name: "Latte", place: "Café", quantity: 3, spent: 19.5 }], months, weekdays: [0, 1, 2, 0, 0, 0, 0] },
    "GET /customer/orders": { orders: [], nextCursor: null },
    ...answers,
  };
  await context.route((url) => url.origin !== SITE, async (route) => {
    const request = route.request();
    const key = `${request.method()} ${new URL(request.url()).pathname}`;
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*" };
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    sent.push({ key, session: request.headers()["x-customer-session"], body: request.postDataJSON() });
    const [status, json] = Array.isArray(all[key]) ? all[key] : [all[key] ? 200 : 404, all[key] || { code: "NOT_FOUND" }];
    return route.fulfill({ status, headers: cors, json });
  });
  const page = await context.newPage();
  page.on("dialog", (d) => { problems.push(`dialog: ${d.message()}`); d.dismiss(); });
  page.on("console", (m) => /Content Security Policy/i.test(m.text()) && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  // A page in another language starts with an offer to switch; not under test here.
  await page.goto(SITE + "/404-to-set-storage");
  await page.evaluate((s) => { localStorage.setItem("oc-lang", "fr"); if (s) localStorage.setItem("oc-session", s); }, signedIn ? "occ_test" : "");
  await page.goto(SITE + pathFor("account", lang) + hash);
  return { page, problems, sent, close: () => context.close() };
};

test("every language has the same texts and placeholders", () => {
  const flat = (o) => Object.entries(o).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : flat(v))).sort();
  const shape = (o) => flat(o).map(([k, v]) => `${k} ${(v.match(/\{\w+\}/g) || []).sort().join()}`);
  assert.deepEqual(shape(fr), shape(en));
  assert.deepEqual(shape(ar), shape(en));
  for (const texts of [en, fr, ar]) assert.ok(flat(texts).every(([, v]) => v.trim()));
});

test("pages are safe to serve: no inline scripts, strict policy, account not indexed", async () => {
  const headers = await readFile(path.join(dist, "_headers"), "utf8");
  assert.match(headers, /script-src 'self';/);
  assert.match(headers, /frame-ancestors 'none'/);
  for (const file of (await readdir(dist, { recursive: true })).filter((f) => f.endsWith(".html"))) {
    const html = await readFile(path.join(dist, file), "utf8");
    const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/g)].filter(([, a]) => !a.includes("ld+json"));
    assert.equal(inline.length, 0, file);
  }
  for (const lang of Object.keys(LANGS)) {
    assert.match(await readFile(path.join(dist, pathFor("account", lang), "index.html"), "utf8"), /noindex/);
  }
});

test("hostile content from a venue stays text", async () => {
  const { page, problems, close } = await open({ hash: "#/news" });
  await page.waitForSelector(".post");
  assert.equal(await page.locator(".post h2").textContent(), post.title);
  assert.equal(await page.locator(".account script, .account [src^='javascript'], .account [src^='data'], .account [href^='javascript']").count(), 0);
  assert.equal(await page.locator(".gallery").count(), 0);
  assert.deepEqual(problems, []);
  await close();
});

test("signing in keeps the session and shows the news; a wrong password says so", async () => {
  const wrong = await open({ signedIn: false, answers: { "POST /customer/login": [401, { code: "WRONG_LOGIN" }] } });
  await wrong.page.fill("#email", "t@example.com");
  await wrong.page.fill("#password", "whatever1");
  await wrong.page.click(".auth-card .btn");
  await wrong.page.getByText(en.errors.WRONG_LOGIN).waitFor();
  await wrong.close();

  const right = await open({ signedIn: false, answers: { "POST /customer/login": { session: "occ_new", customer } } });
  await right.page.fill("#email", "t@example.com");
  await right.page.fill("#password", "whatever1");
  await right.page.click(".auth-card .btn");
  await right.page.waitForSelector(".post");
  assert.equal(right.sent.find((s) => s.key === "GET /customer/feed").session, "occ_new");
  await right.page.locator(".header-account", { hasText: "My account" }).waitFor();
  await right.close();
});

test("an ended session goes back to the sign-in form", async () => {
  const { page, close } = await open({ answers: { "GET /customer/me": [401, { code: "CUSTOMER_SESSION_INVALID" }] } });
  await page.getByText(en.sessionOver).waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem("oc-session")), null);
  await close();
});

test("a reaction the server refuses is taken back", async () => {
  const { page, close } = await open({ hash: "#/news", answers: { [`PUT /customer/posts/${post.id}/reaction`]: [429, { code: "RATE_LIMITED" }] } });
  await page.locator(".react > button").first().click();
  await page.getByText(en.errors.RATE_LIMITED).waitFor();
  assert.equal(await page.locator(".react .is-mine").count(), 0);
  await close();
});

for (const lang of Object.keys(LANGS)) {
  test(`${lang}: every tab fits a small phone`, async () => {
    const { page, problems, close } = await open({ lang, phone: true });
    for (const [tab, selector] of [["news", ".post"], ["orders", ".empty"], ["spending", ".columns"], ["settings", ".board"]]) {
      await page.evaluate((t) => { location.hash = `#/${t}`; }, tab);
      await page.waitForSelector(selector);
      assert.ok((await page.evaluate(() => document.documentElement.scrollWidth)) <= 360, tab);
    }
    assert.deepEqual(problems, []);
    await close();
  });
}
