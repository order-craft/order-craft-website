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

const menu = {
  place, requests: { maxParty: 8 }, loyalty: { points: 40 },
  sections: [{ id: "s1", name: "<i>Bar</i>", categories: [{ id: "c1", name: "Hot", products: [
    { id: "p1", name: "<img src=x onerror=alert(2)>", description: "<script>alert(3)</script>", img: "javascript:alert(1)", price: 6.5, fullPrice: 8, available: true, rating: { stars: 4.5, count: 3 }, earn: 6, cost: 30 },
    { id: "p2", name: "A very long product name that has to wrap on a small phone", description: "", img: null, price: 3, fullPrice: null, available: false, rating: null, earn: 0, cost: null },
  ] }] }, { id: "s2", name: "Kitchen", categories: [{ id: "c2", name: "Plates", products: [{ id: "p3", name: "Couscous", description: "", img: null, price: 20, fullPrice: null, available: true, rating: null, earn: 20, cost: 900 }] }] }],
};
const table = { id: "d".repeat(24), name: "Test Person", phone: "+21620000000", partySize: 2, start: "2030-01-01T18:00:00Z", end: "2030-01-01T20:00:00Z", note: "<b>note</b>", status: "confirmed", table: { id: "t", number: 4 }, reply: "<img src=x onerror=alert(4)>", cancelledBy: null, createdAt: "2026-12-30T10:00:00Z", place };
const order = { id: "e".repeat(24), date: new Date(Date.now() - 3600e3).toISOString(), status: "archived", paid: true, total: 6.5, rewardPoints: null, tableNumber: 1, place, items: [{ productId: "p1", name: "Latte", quantity: 1, unitPrice: 6.5 }], reorder: null };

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
    "GET /customer/places": { places: [{ ...place, takesRequests: true, loyalty: { points: 40 } }], nextPage: null },
    [`GET /customer/places/${place.id}/menu`]: menu,
    "GET /customer/reservations": { reservations: [table], nextCursor: null },
    "GET /customer/loyalty": { accounts: [{ place, points: 40, active: true, rewards: [{ id: "p1", name: "<b>Latte</b>", img: null, cost: 30 }, { id: "p3", name: "Couscous", img: null, cost: 900 }] }], history: [{ id: "h1", kind: "reward", points: -30, product: "Latte", date: "2026-12-30T10:00:00Z", place: place.name }], nextCursor: null },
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

test("hostile names, notes and replies from cafés stay text on the new pages", async () => {
  const { page, problems, close } = await open({ hash: `#/place/${place.id}` });
  await page.waitForSelector(".dish");
  assert.equal(await page.locator(".dish strong").first().textContent(), "<img src=x onerror=alert(2)>");
  assert.equal(await page.locator(".dish img").count(), 0);
  for (const [view, selector] of [["tables", ".bubble"], ["points", ".rewards"], ["places", ".place-card"]]) {
    await page.evaluate((v) => { location.hash = `#/${v}`; }, view);
    await page.waitForSelector(selector);
    assert.equal(await page.locator(".account-main :is(script, img, i b, [href^='javascript'])").count(), 0, view);
  }
  assert.deepEqual(problems, []);
  await close();
});

test("the code for the waiter shows on request, and a refusal says why", async () => {
  const key = "POST /customer/loyalty/code";
  const { page, problems, sent, close } = await open({ hash: "#/points", phone: true, answers: { [key]: { code: "042917" } } });
  await page.getByText(en.pointsUse).waitFor();
  assert.ok(!sent.some((s) => s.key === key), "no code before asking");
  await page.getByRole("button", { name: en.showCode }).click();
  assert.equal(await page.locator(".points-code output").innerText(), "042 917");
  await page.getByText(en.codeShown).waitFor();
  assert.deepEqual(problems, []);
  await close();
  const refused = await open({ hash: "#/points", answers: { [key]: [429, { code: "RATE_LIMITED" }] } });
  await refused.page.getByRole("button", { name: en.showCode }).click();
  await refused.page.locator(".points-code [role=alert]").waitFor();
  await refused.close();
});

test("asking for a table sends the chosen time and shows what the café refuses", async () => {
  const { page, sent, close } = await open({ hash: `#/place/${place.id}`, phone: true, answers: { "POST /customer/reservations": [400, { code: "INVALID_INPUT", field: "start" }] } });
  await page.click(".place-head .btn");
  const day = new Date(Date.now() + 3 * 86400e3).toISOString().slice(0, 10);
  await page.fill("#day", day);
  await page.fill("#time", "20:30");
  await page.fill("#partySize", "4");
  await page.fill("#phone", "20 123 456");
  assert.ok(await page.locator(".ask form").evaluate((f) => f.scrollWidth <= f.clientWidth), "the form fits");
  await page.click(".ask .btn-green");
  await page.getByText(en.errors.field_start).waitFor();
  const { body } = sent.find((s) => s.key === "POST /customer/reservations");
  assert.deepEqual({ ...body, start: undefined }, { place: place.id, start: undefined, partySize: 4, phone: "20 123 456", note: "" });
  assert.equal(body.start, await page.evaluate((d) => new Date(`${d}T20:30`).toISOString(), day));
  await close();
});

test("a table needs a confirmed email, and cancelling asks first", async () => {
  const first = await open({ hash: `#/place/${place.id}`, answers: { "GET /customer/me": { customer: { ...customer, emailVerified: false } } } });
  await first.page.click(".place-head .btn");
  await first.page.getByText(en.verifyForTable).waitFor();
  assert.equal(await first.page.locator("#phone").count(), 0);
  await first.close();
  const { page, sent, close } = await open({ hash: "#/tables", answers: { [`POST /customer/reservations/${table.id}/cancel`]: { reservation: { ...table, status: "cancelled" } } } });
  await page.getByRole("button", { name: en.cancelRequest }).click();
  assert.ok(!sent.some((s) => s.key.startsWith("POST")));
  await page.getByRole("button", { name: en.yesCancel }).click();
  await page.locator(".state.is-off", { hasText: en.t_cancelled }).waitFor();
  await close();
});

test("rating the service sends only the stars given", async () => {
  const path = `/customer/orders/${order.id}/staff-rating`;
  const { page, sent, close } = await open({ hash: "#/orders", answers: {
    "GET /customer/orders": { orders: [order], nextCursor: null },
    [`GET ${path}`]: { canRate: true, team: [{ role: "server", name: "Lina", stars: null }, { role: "preparer", name: "Sami", stars: null }] },
    [`POST ${path}`]: { canRate: false, team: [] },
  } });
  await page.getByRole("button", { name: en.rateVisit }).click();
  await page.locator(".rate").first().locator("label").nth(3).click();
  await page.click(".ask .btn-green");
  await page.getByText(en.ratingSent).waitFor();
  assert.deepEqual(sent.find((s) => s.key === `POST ${path}`).body, { ratings: { server: 4 }, comment: "" });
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
    for (const [tab, selector] of [["news", ".post"], ["places", ".place-card"], [`place/${place.id}`, ".dish"], ["tables", ".order"], ["points", ".rewards"], ["orders", ".empty"], ["spending", ".columns"], ["settings", ".board"]]) {
      await page.evaluate((t) => { location.hash = `#/${t}`; }, tab);
      await page.waitForSelector(selector);
      assert.ok((await page.evaluate(() => document.documentElement.scrollWidth)) <= 360, tab);
    }
    assert.deepEqual(problems, []);
    await close();
  });
}
