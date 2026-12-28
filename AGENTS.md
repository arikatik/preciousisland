# Agent Instructions — Precious Island Static Website

- This repository is a **100% static website** (vanilla HTML, CSS, ES-module JS, and JSON data) hosted on DigitalOcean App Platform Static Site (free tier). **Never add PHP, backend servers, or required build steps.**
- All dynamic content lives in `data/`:
  - `data/site.json` — global navigation, branding, contact info, homepage content, About page, Contact page
  - `data/services.json` — full services directory
  - `data/portfolio.json` — all portfolio items (rendered on `/`, `/portfolio/`, and `/projects/<slug>/`)
  - `data/events.json` — public events with ISO `endDate` (`YYYY-MM-DD`); the homepage `#home-events` section stays hidden unless at least one event has `endDate >= today` (Bali WITA)
  - `data/seo.json` — Schema.org metadata, FAQs, and dedicated SEO/AI landing page copy (`/interpreter-bali-indonesia/`, `/local-partner-indonesia/`)
- **Pre-rendering & SEO/AI Discovery:** After ANY edit to `data/*.json`, ALWAYS run `node scripts/prerender-seo.mjs` followed by `node scripts/validate-data.mjs` so pre-rendered HTML pages (`<route>/index.html`, `projects/<slug>/index.html`), `sitemap.xml`, `llms.txt`, `llms-full.txt`, and `ai-profile.json` stay 100% synced.
- **Adding or updating portfolio items:** Always follow [`PORTFOLIO_PROTOCOL.md`](./PORTFOLIO_PROTOCOL.md) strictly:
  1. Copy uploaded image(s) to `assets/images/portfolio/<slug>.<ext>`.
  2. Prepend/update the item in `data/portfolio.json` and update `meta.lastUpdated`.
  3. Run `node scripts/prerender-seo.mjs && node scripts/validate-data.mjs` and confirm zero errors.
  4. Commit and push to `main` so DigitalOcean / GitHub Pages auto-deploys.
