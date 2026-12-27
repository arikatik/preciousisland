# Precious Island — Static Website

Official static website for **Precious Island (CV Mulya Dwipa)**, a Bali-based sustainability consulting, program implementation, capacity building, and international event management firm in Indonesia.

Built with **pure HTML, CSS, vanilla ES-module JavaScript, and JSON data**—no PHP, no database server, and no build step required—so it runs cleanly on the **DigitalOcean App Platform Free Static Site** tier.

## Structure

```text
.
├── index.html                 # Homepage
├── about.html                 # About Us
├── services.html              # Services
├── portfolio.html             # Filterable & searchable Project Portfolio
├── project.html               # Dynamic Case Study page (?slug=<slug>)
├── events.html                # Ongoing & Past Events (auto-shown on homepage only while active)
├── contact.html               # Contact Us & Map
├── 404.html                   # Static 404 page
├── css/styles.css             # Responsive editorial design system
├── js/
│   ├── app.js                 # Shared JSON loader, header, mobile drawer, footer
│   └── pages.js               # Page-specific JSON renderers
├── data/
│   ├── site.json              # Brand, nav, contact, homepage & about copy
│   ├── services.json          # 4 service categories & 16 services
│   ├── portfolio.json         # All portfolio items (single source of truth)
│   └── events.json            # Events with ISO endDate (homepage highlights only non-expired events)
├── assets/
│   ├── images/                # Local self-contained brand, partner & portfolio images
│   └── docs/                  # Official Company Profile PDF
├── scripts/
│   ├── validate-data.mjs      # Validates JSON schemas & verifies all asset paths exist
│   └── add-portfolio.mjs      # CLI helper to add a portfolio item & copy its image
├── .do/app.yaml               # DigitalOcean App Platform Static Site spec
├── PORTFOLIO_PROTOCOL.md      # Repeatable workflow for adding new portfolio items
└── AGENTS.md                  # AI agent instructions for this repo
```

## Deploying to DigitalOcean Static App (Free Tier)

1. Go to **DigitalOcean Cloud → App Platform → Create App**.
2. Choose **GitHub** and select **`arikatik/preciousisland`** (`main` branch, **Autodeploy** enabled).
3. Ensure the component type is **Static Site** (Free Starter tier—up to 3 free static sites on DigitalOcean).
4. Leave **Build Command** empty and set **Output Directory** to `/` (or import `.do/app.yaml`).
5. Set **Index Document** to `index.html` and **Error Document** to `404.html`.
6. Deploy—and later attach `preciousisland.id` under **Settings → Domains**.

## Updating the Portfolio

See [`PORTFOLIO_PROTOCOL.md`](./PORTFOLIO_PROTOCOL.md) for the exact step-by-step protocol and prompt template for adding new portfolio items with uploaded images.

## Local Preview & Validation

```bash
# Validate all JSON data files and verify every asset path exists
node scripts/validate-data.mjs

# Preview locally
python3 -m http.server 8080
```
