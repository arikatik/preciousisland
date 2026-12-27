#!/usr/bin/env node
/**
 * Helper CLI to add a new portfolio item to data/portfolio.json and copy its
 * uploaded image(s) into assets/images/portfolio/.
 *
 * Usage:
 *   node scripts/add-portfolio.mjs \
 *     --title "Project Title" \
 *     --category "Sustainability Consulting" \
 *     --client "Partner Name" \
 *     --location "Bali" \
 *     --dateRange "January 2027" \
 *     --year 2027 \
 *     --summary "Concise 1-2 sentence summary." \
 *     --image /path/to/uploaded-image.jpg \
 *     [--slug custom-slug] \
 *     [--subtitle "Optional subtitle"] \
 *     [--tags "Tag 1,Tag 2"] \
 *     [--highlight "Optional pull-quote highlight"] \
 *     [--overview "Overview paragraph"] \
 *     [--featured]
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PORTFOLIO_JSON = path.join(ROOT, 'data', 'portfolio.json');
const PORTFOLIO_IMG_DIR = path.join(ROOT, 'assets', 'images', 'portfolio');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      args[key] = true;
    } else {
      args[key] = next;
      i++;
    }
  }
  return args;
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

const args = parseArgs(process.argv.slice(2));
const required = ['title', 'category', 'client', 'location', 'dateRange', 'summary', 'image'];
const missing = required.filter((k) => !args[k]);

if (missing.length > 0) {
  console.error(`Missing required arguments: ${missing.map((m) => `--${m}`).join(', ')}`);
  process.exit(1);
}

if (!fs.existsSync(args.image)) {
  console.error(`Image file not found: ${args.image}`);
  process.exit(1);
}

const slug = args.slug ? slugify(args.slug) : slugify(args.title);
const ext = path.extname(args.image).toLowerCase() || '.jpg';
const targetImageRel = `assets/images/portfolio/${slug}${ext}`;
const targetImageAbs = path.join(ROOT, targetImageRel);

fs.mkdirSync(PORTFOLIO_IMG_DIR, { recursive: true });
fs.copyFileSync(args.image, targetImageAbs);

const portfolio = JSON.parse(fs.readFileSync(PORTFOLIO_JSON, 'utf8'));
if (portfolio.items.some((item) => item.slug === slug)) {
  console.error(`A portfolio item with slug "${slug}" already exists.`);
  process.exit(1);
}

const year = Number(args.year) || new Date().getFullYear();
const tags = args.tags
  ? args.tags.split(',').map((t) => t.trim()).filter(Boolean)
  : [args.category];

const newItem = {
  slug,
  title: args.title,
  subtitle: args.subtitle || '',
  category: args.category,
  tags,
  client: args.client,
  location: args.location,
  dateRange: args.dateRange,
  year,
  featured: Boolean(args.featured),
  summary: args.summary,
  image: targetImageRel,
  imageAlt: args.imageAlt || `${args.title} — Precious Island`,
  heroImage: targetImageRel,
  gallery: [],
  ...(args.highlight ? { highlight: args.highlight } : {}),
  sections: [
    {
      heading: 'Overview',
      paragraphs: [args.overview || args.summary],
    },
  ],
  ctaHeading: 'Partner with Precious Island to build meaningful sustainability impact in Indonesia.',
};

// Prepend newest item to the top of the portfolio
portfolio.items.unshift(newItem);
portfolio.meta.lastUpdated = new Date().toISOString().slice(0, 10);

fs.writeFileSync(PORTFOLIO_JSON, `${JSON.stringify(portfolio, null, 2)}\n`, 'utf8');
console.log(`Added portfolio item "${slug}" and copied image to ${targetImageRel}.`);
