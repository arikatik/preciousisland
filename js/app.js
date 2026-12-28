/**
 * Precious Island — Core Shared Runtime
 * Supports both pre-rendered static HTML hydration and dynamic JSON rendering,
 * including nested pages under projects/ via data-base="../".
 */

const cache = new Map();

export function getBasePath() {
  return document.body?.dataset?.base || '';
}

export async function loadJSON(path) {
  const fullPath = path.startsWith('http') || path.startsWith('/') ? path : `${getBasePath()}${path}`;
  if (cache.has(fullPath)) return cache.get(fullPath);
  const res = await fetch(fullPath, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`Failed to load ${fullPath} (${res.status})`);
  }
  const data = await res.json();
  cache.set(fullPath, data);
  return data;
}

export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const ICONS = {
  arrowRight: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 10h11m-4.5-4.5L15.5 10 11 14.5"/></svg>`,
  menu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  close: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path stroke-linecap="round" d="M16 3v4M8 3v4M3 10h18"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 20C5 11 11 5 20 4c-1 9-7 15-15 16z"/><path stroke-linecap="round" d="M5 20l7-7"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1"/><circle cx="10" cy="7" r="3.5"/><path stroke-linecap="round" stroke-linejoin="round" d="M21 20v-1a3.5 3.5 0 0 0-2.5-3.35M15.5 3.7a3.5 3.5 0 0 1 0 6.6"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/></svg>`,
  download: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v11m0 0l-4-4m4 4l4-4M4 20h16"/></svg>`,
  external: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M14 5h5v5M10 14L19 5M19 13v6H5V5h6"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="M20 20l-3.8-3.8"/></svg>`,
  mail: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path stroke-linecap="round" stroke-linejoin="round" d="M3 7l9 6 9-6"/></svg>`,
  phone: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`
};

function routeHref(base, href) {
  if (!href) return base || './';
  return `${base}${href}`;
}

export function renderHeader(site, activePageId) {
  const base = getBasePath();
  const homeHref = routeHref(base, '');
  const headerSlot = document.getElementById('site-header');
  if (!headerSlot) return;

  const navItems = site.navigation
    .map((item) => {
      const current = item.id === activePageId ? ' aria-current="page"' : '';
      return `<li><a class="site-nav__link" href="${esc(routeHref(base, item.href))}"${current}>${esc(item.label)}</a></li>`;
    })
    .join('');

  const drawerItems = site.navigation
    .map((item) => {
      const current = item.id === activePageId ? ' aria-current="page"' : '';
      return `<li><a href="${esc(routeHref(base, item.href))}"${current}>${esc(item.label)}</a></li>`;
    })
    .join('');

  if (!headerSlot.innerHTML.trim()) {
    headerSlot.className = 'site-header';
    headerSlot.innerHTML = `
      <div class="container site-header__inner">
        <a class="brand-link" href="${esc(homeHref)}" aria-label="${esc(site.brand.name)} — Home">
          <img src="${esc(base + site.brand.logoDefault)}" alt="${esc(site.brand.name)}" width="160" height="40">
        </a>
        <nav class="site-nav" aria-label="Main navigation">
          <ul class="site-nav__list">${navItems}</ul>
        </nav>
        <a class="btn btn--primary header-cta" href="${esc(site.contact.whatsappUrl)}" target="_blank" rel="noopener noreferrer">
          Partner with Us
        </a>
        <button id="drawer-open" class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-drawer">
          ${ICONS.menu}
        </button>
      </div>
    `;
  }

  let dialog = document.getElementById('mobile-drawer');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'mobile-drawer';
    dialog.className = 'Drawer';
    dialog.setAttribute('aria-label', 'Mobile navigation');
    dialog.innerHTML = `
      <div class="Drawer-scroller">
        <div class="Drawer-sheet">
          <div class="Drawer-header">
            <a class="brand-link" href="${esc(homeHref)}">
              <img src="${esc(base + site.brand.logoDefault)}" alt="${esc(site.brand.name)}" width="136" height="34">
            </a>
            <button id="drawer-close" class="Drawer-close" type="button" aria-label="Close menu" autofocus>
              ${ICONS.close}
            </button>
          </div>
          <nav aria-label="Mobile navigation links">
            <ul class="Drawer-nav">${drawerItems}</ul>
          </nav>
          <div class="Drawer-footer">
            <a class="btn btn--primary" style="width:100%" href="${esc(site.contact.whatsappUrl)}" target="_blank" rel="noopener noreferrer">
              Partner with Us via WhatsApp
            </a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);
  }
  initDrawer(dialog);
}

function initDrawer(drawer) {
  if (drawer.dataset.initialized === 'true') return;
  const openBtn = document.getElementById('drawer-open');
  const closeBtn = drawer.querySelector('#drawer-close');
  const scroller = drawer.querySelector('.Drawer-scroller');
  const sheet = drawer.querySelector('.Drawer-sheet');
  if (!openBtn || !closeBtn || !scroller || !sheet) return;
  drawer.dataset.initialized = 'true';

  async function openDrawer() {
    drawer.showModal();
    if (!CSS.supports('scroll-initial-target', 'nearest')) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );
    }
    scroller.scrollTo({ left: 0, behavior: 'auto' });
  }

  function closeDrawer() {
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
  }

  if (!CSS.supports('animation-timeline: scroll()')) {
    scroller.addEventListener('scroll', () => {
      const width = sheet.offsetWidth || 1;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
      drawer.style.setProperty('--drawer-backdrop', String(ratio));
    });
  }

  const visibleThreshold = Math.min(0.05, 1 / Math.max(window.innerWidth, 320));
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      if (entry.intersectionRatio < visibleThreshold && drawer.open) {
        drawer.close();
        openBtn.setAttribute('aria-expanded', 'false');
      } else if (entry.intersectionRatio >= 0.99) {
        openBtn.setAttribute('aria-expanded', 'true');
      }
    },
    { root: drawer, threshold: [visibleThreshold, 1] }
  );
  observer.observe(sheet);

  openBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);
  drawer.addEventListener('click', (event) => {
    if (!sheet.contains(event.target)) closeDrawer();
  });
  drawer.addEventListener('cancel', (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeDrawer();
    }
  });
}

export function renderCompanyProfileBanner(site, targetId = 'company-profile-slot') {
  const el = document.getElementById(targetId);
  if (!el || el.innerHTML.trim()) return;
  const base = getBasePath();
  const p = site.companyProfile;
  el.innerHTML = `
    <div class="container">
      <div class="profile-card">
        <img class="profile-card__cover" src="${esc(base + p.coverImage)}" alt="Precious Island Company Profile cover" loading="lazy" width="160" height="226">
        <div>
          <span class="eyebrow" style="color:#7ee3d7">Company Profile</span>
          <h3>${esc(p.heading)}</h3>
          <p>${esc(p.subtitle)}</p>
        </div>
        <div>
          <a class="btn btn--white" href="${esc(base + p.pdfUrl)}" target="_blank" rel="noopener noreferrer">
            ${ICONS.download}
            ${esc(p.buttonLabel)}
          </a>
        </div>
      </div>
    </div>
  `;
}

export function renderFooter(site) {
  const footerSlot = document.getElementById('site-footer');
  if (!footerSlot || footerSlot.innerHTML.trim()) return;
  const base = getBasePath();
  const homeHref = routeHref(base, '');

  const navLinks = site.footerNavigation
    .map((item) => {
      const href = item.external ? item.href : routeHref(base, item.href);
      const attrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<li><a href="${esc(href)}"${attrs}>${esc(item.label)}</a></li>`;
    })
    .join('');

  const socialLinks = site.contact.socials
    .map(
      (s) =>
        `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)} (${esc(s.handle)})</a></li>`
    )
    .join('');

  const year = new Date().getFullYear();

  footerSlot.className = 'site-footer';
  footerSlot.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="${esc(homeHref)}" aria-label="${esc(site.brand.name)}">
            <img class="footer-logo" src="${esc(base + site.brand.logoWhite)}" alt="${esc(site.brand.name)}" loading="lazy" width="152" height="38">
          </a>
          <p class="footer-bio">${esc(site.brand.shortBio)}</p>
        </div>

        <div>
          <h2 class="footer-heading">Contact Us</h2>
          <ul class="footer-links">
            <li>${esc(site.contact.location)}</li>
            <li><a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a></li>
            <li><a href="${esc(site.contact.whatsappUrl)}" target="_blank" rel="noopener noreferrer">${esc(site.contact.phoneDisplay)}</a></li>
            ${socialLinks}
          </ul>
        </div>

        <div>
          <h2 class="footer-heading">Navigation</h2>
          <ul class="footer-links">${navLinks}</ul>
        </div>

        <div>
          <h2 class="footer-heading">Work Together With Us</h2>
          <p class="footer-bio" style="margin-bottom:1.1rem">
            Get updates on special events and explore how we can collaborate on sustainability programs across Indonesia.
          </p>
          <a class="btn btn--primary" href="${esc(site.contact.whatsappUrl)}?text=${encodeURIComponent('Hello Precious Island, I would like to connect and explore collaboration in Indonesia.')}" target="_blank" rel="noopener noreferrer">
            Connect via WhatsApp
          </a>
        </div>
      </div>

      <div class="footer-bottom">
        <span>&copy; ${year} ${esc(site.brand.name)} (${esc(site.brand.legalName)}). All rights reserved.</span>
        <span>Bali, Indonesia &middot; Sustainability Consulting, Interpreting &amp; Local Implementation</span>
      </div>
    </div>
  `;
}

export function renderPortfolioCard(item) {
  const base = getBasePath();
  const href = `${base}projects/${encodeURIComponent(item.slug)}/`;
  return `
    <article class="case-card">
      <a class="case-card__media" href="${href}" aria-label="Read case study: ${esc(item.title)}">
        <img src="${esc(base + item.image)}" alt="${esc(item.imageAlt || item.title)}" loading="lazy" width="640" height="400">
      </a>
      <div class="case-card__body">
        <div class="tag-row">
          <span class="badge">${esc(item.category)}</span>
          ${item.year ? `<span class="badge badge--neutral">${esc(item.year)}</span>` : ''}
        </div>
        <h3 class="case-card__title">
          <a href="${href}">${esc(item.title)}</a>
        </h3>
        <p class="case-card__summary">${esc(item.summary)}</p>
        <div class="case-card__meta">
          <span class="meta-item">${ICONS.pin}<span>${esc(item.location)}</span></span>
          <span class="meta-item">${ICONS.calendar}<span>${esc(item.dateRange)}</span></span>
        </div>
        <a class="text-link" href="${href}">
          View Case Study ${ICONS.arrowRight}
        </a>
      </div>
    </article>
  `;
}

export async function initShell(activePageId) {
  const site = await loadJSON('data/site.json');
  renderHeader(site, activePageId);
  renderFooter(site);
  return site;
}
