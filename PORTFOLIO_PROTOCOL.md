# Precious Island — Portfolio Update Protocol

This document defines the exact, repeatable protocol for adding or updating portfolio items on the Precious Island static website whenever a new image and project details are provided.

Because the site is 100% static (HTML/CSS/JS + JSON) and deployed via DigitalOcean App Platform Static Site connected to GitHub, **every portfolio update is just an image commit + a JSON update**.

---

## Quick Prompt Template (For the Site Owner)

Whenever you want to add a new portfolio item, simply upload the image(s) in chat and send a message like:

> **Add new portfolio item to Precious Island:**
> - **Title:** Coastal Waste Management Workshop in Lombok
> - **Client / Partner:** Ministry of Environment & Local NGOs
> - **Category:** Capacity Building *(choices: `Sustainability Consulting`, `Event Management`, `Capacity Building`, `Interpreting & Advisory`)*
> - **Location:** Lombok, West Nusa Tenggara
> - **Timeline:** March 2027 – May 2027
> - **Summary:** A two-month training and waste-sorting implementation program for coastal tourism villages in Lombok.
> - **Key Outcomes / Details:** *(paste bullets, notes, or draft text — optional)*
> - **Featured on homepage?** Yes / No

You can also upload multiple images (specify which one is the main cover photo and which ones belong in the gallery).

---

## Execution Checklist (For the Agent)

Follow these steps in order every time the user asks to add or update a portfolio item:

### 1. Locate the Uploaded Image(s)
- Check the user's uploaded file(s) (typically staged in `/home/antigravity/upload/<filename>` or the provided path).
- Generate a clean lowercase kebab-case `slug` from the project title (e.g., `coastal-waste-management-lombok`).
- Copy the primary cover image into:
  ```
  assets/images/portfolio/<slug>.<ext>
  ```
  *(Use `.jpg`, `.jpeg`, `.png`, or `.webp`. Lowercase extension. Keep image sizes web-friendly; compress if larger than ~2 MB.)*
- If additional gallery images were uploaded, save them as:
  ```
  assets/images/portfolio/<slug>-2.<ext>
  assets/images/portfolio/<slug>-3.<ext>
  ```

### 2. Update `data/portfolio.json`
- Prepend the new portfolio object to the **beginning** of the `items` array in `data/portfolio.json` (newest first).
- Update `meta.lastUpdated` to today's ISO date (`YYYY-MM-DD`).
- Follow this exact JSON schema:

```json
{
  "slug": "coastal-waste-management-lombok",
  "title": "Coastal Waste Management Workshop in Lombok",
  "subtitle": "Optional concise subheadline shown under the title on the detail page",
  "category": "Capacity Building",
  "tags": ["Waste Management", "Sustainable Tourism", "Lombok"],
  "client": "Partner or Client Name",
  "location": "Lombok, West Nusa Tenggara",
  "dateRange": "March 2027 – May 2027",
  "year": 2027,
  "featured": false,
  "summary": "1–2 sentence overview displayed on portfolio cards.",
  "image": "assets/images/portfolio/coastal-waste-management-lombok.jpg",
  "imageAlt": "Descriptive alt text for accessibility",
  "heroImage": "assets/images/portfolio/coastal-waste-management-lombok.jpg",
  "gallery": [
    {
      "src": "assets/images/portfolio/coastal-waste-management-lombok-2.jpg",
      "alt": "Descriptive alt text",
      "caption": "Optional caption displayed below the gallery image"
    }
  ],
  "highlight": "Optional pull-quote or key impact takeaway.",
  "externalLink": {
    "label": "Optional external button label",
    "url": "https://example.org"
  },
  "sections": [
    {
      "heading": "Overview",
      "paragraphs": ["Full context paragraph..."]
    },
    {
      "heading": "Precious Island’s Role",
      "bullets": [
        "Key deliverable or activity 1.",
        "Key deliverable or activity 2."
      ]
    },
    {
      "heading": "Results & Impact",
      "bullets": [
        "Measurable outcome 1.",
        "Measurable outcome 2."
      ]
    }
  ],
  "ctaHeading": "Partner with Precious Island to create meaningful sustainability outcomes in Indonesia."
}
```

- **Tip:** You can scaffold the entry quickly via CLI:
  ```bash
  node scripts/add-portfolio.mjs \
    --title "..." \
    --category "Capacity Building" \
    --client "..." \
    --location "..." \
    --dateRange "..." \
    --year 2027 \
    --summary "..." \
    --image "/path/to/uploaded.jpg"
  ```
  and then enrich `sections` and `gallery` in `data/portfolio.json`.
- If the user asks to feature the item in the homepage's 2 top **Featured Case Studies** cards, also update `home.featuredCaseStudies` in `data/site.json`. (Note: the homepage **Latest Portfolio Highlights** grid automatically pulls the top 3 items from `data/portfolio.json`!)

### 3. Regenerate Static SEO Pages & Validate JSON
Run the pre-renderer and validator before committing:
```bash
node scripts/prerender-seo.mjs
node scripts/validate-data.mjs
```
`prerender-seo.mjs` automatically creates `projects/<slug>.html` and refreshes `portfolio.html`, `index.html`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, and `ai-profile.json`. Confirm validation exits with `0` (`Validation PASSED`).

### 4. Commit & Push to GitHub
```bash
git status
git add assets/images/portfolio/ data/ projects/ index.html portfolio.html sitemap.xml llms.txt llms-full.txt ai-profile.json
git commit -m "portfolio: add <slug>"
git push origin main
```
DigitalOcean App Platform (and GitHub Pages) automatically detect the push to `main` and publish the updated static site.

### 5. Report Back
Provide the user with:
- The new portfolio item's slug and static URL (`projects/<slug>.html`)
- The committed image path(s)
- The GitHub commit hash/link confirming the push succeeded
