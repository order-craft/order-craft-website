# Order Craft website

The public website of Order Craft, in French (`/`), Arabic (`/ar/`, right to left) and English (`/en/`).
Every page is written to a plain HTML file at build time, so it can be hosted anywhere that serves files.

## Run it

```bash
npm install
npm run dev       # work on it
npm run build     # writes the finished site to dist/
npm run preview   # look at dist/ locally, with the security headers of the real site
npm test          # checks dist/ in Google Chrome, with a stand-in for the backend
```

Node 20 or newer.

## Settings

Copy `.env.example` to `.env`, or set these when building:

| Variable | What it does |
| --- | --- |
| `VITE_SITE_URL` | The final address, such as `https://example.com`. Adds canonical links, language links, share images and `sitemap.xml`. Set it before going live. |
| `VITE_LOGIN_URL` | The address of the venue dashboard. The "Log in" link appears only when this is set. |
| `VITE_API_URL` | The Order Craft backend. Customer accounts, news, orders and spending come from there. It also goes into the security policy, so rebuild after changing it. |

## Customer accounts

`/compte/` (`/ar/account/`, `/en/account/`) is the signed-in side: news, orders, spending and settings. Its code is in `src/account/` and loads only on that page; its texts are in `src/account/text/`. To try it with demo data, run `npm run demo` in `order-craft-backend` and start this site with `VITE_API_URL=http://localhost:3123 npm run dev`.

The build writes `dist/_headers`, which Netlify reads. On another host, send the same headers: the Content-Security-Policy is what keeps a customer's session out of reach of foreign scripts.

## Where things are

| To change | Edit |
| --- | --- |
| Texts | `src/content/fr.js`, `ar.js`, `en.js` (same keys in all three) |
| Phone, WhatsApp, e-mail, calculator prices, page addresses | `src/site.js` |
| Prices as written on the page | `pricing.plans` in each content file |
| App recordings and screenshots | `public/media/fr`, `public/media/en` (Arabic pages use the French ones, because the app has no Arabic interface) |
| Films and their subtitles | `public/media/film` |
| Colours and type | the top of `src/styles/base.css` |

The app was filmed with a demo café, and the site says so next to the screens.
The contact form has no server: it writes the message and opens WhatsApp or the visitor's mail app.

## Hosting

Upload `dist/`. Addresses end in a folder (`/tarifs/`), so the host must serve `index.html` inside folders:

- **S3 with CloudFront**: with a private bucket, add a CloudFront Function on viewer request that appends `index.html` to addresses ending in `/`. Use `/404.html` as the error page, with status 404.
- **Netlify**: `netlify.toml` holds the build settings and takes the address from Netlify, so `VITE_SITE_URL` is not needed there. `public/_redirects` forwards the old site's addresses there. On another host, add the same redirects by hand.

Files in `dist/assets/` have a new name whenever they change and can be cached for a year. Files in `media/` and `brand/` keep their names, so give them a shorter cache.
