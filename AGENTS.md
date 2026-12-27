# Agent Instructions — Precious Island Static Website

- This repository is a **100% static website** (vanilla HTML, CSS, ES-module JS, and JSON data) hosted on DigitalOcean App Platform Static Site (free tier). **Never add PHP, backend servers, or required build steps.**
- All dynamic content lives in `data/`:
  - `data/site.json` — global navigation, branding, contact info, homepage content, About page, Contact page
  - `data/services.json` — full services directory
  - `data/portfolio.json` — all portfolio items (rendered on `index.html`, `portfolio.html`, and `project.html?slug=<slug>`)
  - `data/events.json` — public events with ISO `endDate` (`YYYY-MM-DD`); the homepage `#home-events` section stays hidden unless at least one event has `endDate >= today` (Bali WITA)
- **Adding or updating portfolio items:** Always follow [`PORTFOLIO_PROTOCOL.md`](./PORTFOLIO_PROTOCOL.md) strictly:
  1. Copy uploaded image(s) to `assets/images/portfolio/<slug>.<ext>`.
  2. Prepend/update the item in `data/portfolio.json` and update `meta.lastUpdated`.
  3. Run `node scripts/validate-data.mjs` and confirm it passes with zero errors.
  4. Commit and push to `main` so DigitalOcean auto-deploys.
