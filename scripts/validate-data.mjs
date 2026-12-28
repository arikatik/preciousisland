#!/usr/bin/env node
/**
 * Validates all Precious Island JSON data files and ensures every referenced
 * local asset (images, PDFs) exists on disk.
 *
 * Usage: node scripts/validate-data.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const errors = [];

function checkFileExists(relPath, context) {
  if (!relPath || /^https?:\/\//i.test(relPath)) return;
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    errors.push(`Missing asset "${relPath}" referenced in ${context}`);
  }
}

function readJson(relPath) {
  const full = path.join(ROOT, relPath);
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${relPath}: ${err.message}`);
    return null;
  }
}

const site = readJson('data/site.json');
const services = readJson('data/services.json');
const portfolio = readJson('data/portfolio.json');
const events = readJson('data/events.json');

if (site) {
  checkFileExists(site.brand?.logoDefault, 'site.brand.logoDefault');
  checkFileExists(site.brand?.logoWhite, 'site.brand.logoWhite');
  checkFileExists(site.brand?.favicon, 'site.brand.favicon');
  checkFileExists(site.brand?.appleTouchIcon, 'site.brand.appleTouchIcon');
  checkFileExists(site.companyProfile?.pdfUrl, 'site.companyProfile.pdfUrl');
  checkFileExists(site.companyProfile?.coverImage, 'site.companyProfile.coverImage');
  checkFileExists(site.home?.hero?.image, 'site.home.hero.image');
  checkFileExists(site.home?.about?.image, 'site.home.about.image');
  checkFileExists(site.home?.gycBanner?.image, 'site.home.gycBanner.image');
  checkFileExists(site.aboutPage?.heroImage, 'site.aboutPage.heroImage');
  checkFileExists(site.aboutPage?.expertise?.image, 'site.aboutPage.expertise.image');
  checkFileExists(site.contactPage?.heroImage, 'site.contactPage.heroImage');
  for (const p of site.home?.partners || []) {
    checkFileExists(p.logo, `site.home.partners (${p.name})`);
  }
  for (const c of site.home?.featuredCaseStudies || []) {
    checkFileExists(c.image, `site.home.featuredCaseStudies (${c.slug})`);
  }
}

if (services) {
  checkFileExists(services.hero?.image, 'services.hero.image');
  for (const cat of services.categories || []) {
    checkFileExists(cat.image, `services.categories (${cat.id})`);
  }
}

const VALID_CATEGORIES = new Set([
  'Sustainability Consulting',
  'Event Management',
  'Capacity Building',
  'Interpreting & Advisory',
]);

if (portfolio) {
  if (!Array.isArray(portfolio.items) || portfolio.items.length === 0) {
    errors.push('portfolio.json must contain a non-empty "items" array');
  } else {
    const slugs = new Set();
    const requiredFields = ['slug', 'title', 'category', 'client', 'location', 'dateRange', 'year', 'summary', 'image'];
    for (const [idx, item] of portfolio.items.entries()) {
      const ctx = `portfolio.items[${idx}] (${item.slug || 'unnamed'})`;
      for (const field of requiredFields) {
        if (item[field] === undefined || item[field] === null || item[field] === '') {
          errors.push(`Missing required field "${field}" in ${ctx}`);
        }
      }
      if (item.slug) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) {
          errors.push(`Slug "${item.slug}" in ${ctx} must be lowercase kebab-case`);
        }
        if (slugs.has(item.slug)) {
          errors.push(`Duplicate portfolio slug "${item.slug}"`);
        }
        slugs.add(item.slug);
      }
      if (item.category && !VALID_CATEGORIES.has(item.category)) {
        console.warn(`WARN: Non-standard category "${item.category}" in ${ctx}`);
      }
      checkFileExists(item.image, `${ctx}.image`);
      if (item.heroImage) checkFileExists(item.heroImage, `${ctx}.heroImage`);
      for (const [gIdx, g] of (item.gallery || []).entries()) {
        checkFileExists(g.src, `${ctx}.gallery[${gIdx}].src`);
      }
    }
  }
}

if (events) {
  const isoDateRe = /^\d{4}-\d{2}-\d{2}$/;
  for (const [idx, ev] of (events.events || []).entries()) {
    const ctx = `events.events[${idx}] (${ev.slug || 'unnamed'})`;
    if (!ev.endDate || !isoDateRe.test(ev.endDate)) {
      errors.push(`Invalid or missing "endDate" (expected YYYY-MM-DD) in ${ctx}`);
    }
    if (ev.startDate && !isoDateRe.test(ev.startDate)) {
      errors.push(`Invalid "startDate" (expected YYYY-MM-DD) in ${ctx}`);
    }
    checkFileExists(ev.image, `${ctx}.image`);
    for (const f of ev.facilitators || []) {
      checkFileExists(f.photo, `${ctx}.facilitators (${f.name})`);
    }
  }
}

const seo = readJson('data/seo.json');

if (seo) {
  checkFileExists(seo.interpreterPage?.heroImage, 'seo.interpreterPage.heroImage');
  checkFileExists(seo.localPartnerPage?.heroImage, 'seo.localPartnerPage.heroImage');
}

const requiredGeneratedFiles = [
  'index.html',
  'about/index.html',
  'services/index.html',
  'portfolio/index.html',
  'events/index.html',
  'contact/index.html',
  'interpreter-bali-indonesia/index.html',
  'local-partner-indonesia/index.html',
  'robots.txt',
  'sitemap.xml',
  'llms.txt',
  'llms-full.txt',
  'ai-profile.json',
];
for (const rel of requiredGeneratedFiles) {
  checkFileExists(rel, 'generated SEO/AI discovery output (run node scripts/prerender-seo.mjs)');
}
if (portfolio?.items) {
  for (const item of portfolio.items) {
    checkFileExists(`projects/${item.slug}/index.html`, `static case study page for ${item.slug}`);
  }
}

if (errors.length > 0) {
  console.error('Validation FAILED:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`Validation PASSED (${portfolio.items.length} portfolio items + static pages, ${(events?.events || []).length} events, SEO/AI discovery files & assets verified).`);
