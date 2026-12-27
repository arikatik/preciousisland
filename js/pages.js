/**
 * Precious Island — Page-Specific Dynamic Renderers (JSON-driven)
 */

import {
  ICONS,
  esc,
  initShell,
  loadJSON,
  renderCompanyProfileBanner,
  renderPortfolioCard,
} from './app.js';

function getTodayBaliISO() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function isEventOngoing(ev) {
  if (!ev || !ev.endDate) return false;
  return String(ev.endDate) >= getTodayBaliISO();
}

function renderHome(site, portfolio, eventsData) {
  const { home } = site;

  // Hero
  const heroSlot = document.getElementById('home-hero');
  if (heroSlot) {
    const metricsHtml = home.hero.highlights
      .map(
        (m) => `
          <div>
            <div class="metric__value">${esc(m.value)}</div>
            <div class="metric__label">${esc(m.label)}</div>
          </div>
        `
      )
      .join('');

    heroSlot.innerHTML = `
      <div class="container hero__grid">
        <div>
          <span class="eyebrow">${esc(home.hero.eyebrow)}</span>
          <h1 class="hero__title">${esc(home.hero.headline)}</h1>
          <p class="hero__subtitle">${esc(home.hero.subheadline)}</p>
          <div class="btn-group">
            <a class="btn btn--primary" href="${esc(home.hero.primaryCta.href)}" target="_blank" rel="noopener noreferrer">
              ${esc(home.hero.primaryCta.label)} ${ICONS.arrowRight}
            </a>
            <a class="btn btn--outline" href="${esc(home.hero.secondaryCta.href)}">
              ${esc(home.hero.secondaryCta.label)}
            </a>
          </div>
          <div class="hero__metrics">${metricsHtml}</div>
        </div>
        <div class="hero__media">
          <div class="hero__frame">
            <img src="${esc(home.hero.image)}" alt="${esc(home.hero.imageAlt)}" fetchpriority="high" width="960" height="720">
            <div class="hero__caption">
              <div>
                <strong>Bali &amp; Across Indonesia</strong>
                <span>Consulting &middot; Events &middot; Capacity Building</span>
              </div>
              <span class="badge badge--teal">Since ${esc(site.brand.foundedYear)}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Partners
  const partnersSlot = document.getElementById('home-partners');
  if (partnersSlot) {
    const tiles = home.partners
      .map(
        (p) => `
          <div class="partner-tile">
            <img src="${esc(p.logo)}" alt="${esc(p.name)}" loading="lazy" width="120" height="48">
          </div>
        `
      )
      .join('');
    partnersSlot.innerHTML = `
      <div class="container">
        <p class="partners-label">${esc(home.partnersHeading)}</p>
        <div class="partners-grid">${tiles}</div>
      </div>
    `;
  }

  // About & 4 Service Pillars
  const aboutSlot = document.getElementById('home-about');
  if (aboutSlot) {
    const pillarsHtml = home.serviceHighlights
      .map(
        (s) => `
          <article class="pillar-card">
            <div class="pillar-card__icon">${ICONS[s.icon] || ICONS.leaf}</div>
            <h3>${esc(s.title)}</h3>
            <p>${esc(s.description)}</p>
          </article>
        `
      )
      .join('');

    aboutSlot.innerHTML = `
      <div class="container">
        <div class="split-grid">
          <div>
            <span class="eyebrow">${esc(home.about.eyebrow)}</span>
            <h2 class="section-title">${esc(home.about.heading)}</h2>
            <p class="section-lead" style="color:var(--color-body);margin-bottom:1.5rem">${esc(home.about.body)}</p>
            <div class="btn-group">
              <a class="btn btn--blue" href="${esc(home.about.linkHref)}">${esc(home.about.linkLabel)} ${ICONS.arrowRight}</a>
              <a class="btn btn--outline" href="services.html">See Our Services</a>
            </div>
          </div>
          <div class="editorial-image">
            <img src="${esc(home.about.image)}" alt="${esc(home.about.imageAlt)}" loading="lazy" width="720" height="800">
          </div>
        </div>

        <div class="service-pillars">${pillarsHtml}</div>
      </div>
    `;
  }

  // Conditional Ongoing Events (ONLY shown on homepage when >= 1 non-expired event exists)
  const eventsSlot = document.getElementById('home-events');
  if (eventsSlot) {
    const ongoingEvents = (eventsData?.events || []).filter(isEventOngoing);
    if (ongoingEvents.length > 0) {
      const eventCards = ongoingEvents
        .map(
          (ev) => `
            <article class="case-card">
              <a class="case-card__media" href="events.html#${encodeURIComponent(ev.slug)}" aria-label="${esc(ev.title)}">
                <img src="${esc(ev.image)}" alt="${esc(ev.title)}" loading="lazy" width="720" height="450">
              </a>
              <div class="case-card__body">
                <div class="tag-row">
                  <span class="badge badge--teal">Ongoing / Upcoming</span>
                  ${ev.badge ? `<span class="badge badge--neutral">${esc(ev.badge)}</span>` : ''}
                </div>
                <h3 class="case-card__title">
                  <a href="events.html#${encodeURIComponent(ev.slug)}">${esc(ev.title)}</a>
                </h3>
                ${ev.subtitle ? `<p style="font-weight:600;color:var(--color-primary);font-size:0.94rem;margin-bottom:0.55rem">${esc(ev.subtitle)}</p>` : ''}
                <p class="case-card__summary">${esc(ev.description)}</p>
                <div class="case-card__meta">
                  <span class="meta-item">${ICONS.calendar}<span>${esc(ev.dateDisplay)}${ev.time ? ` &middot; ${esc(ev.time)}` : ''}</span></span>
                  <span class="meta-item">${ICONS.pin}<span>${esc(ev.venue)}</span></span>
                </div>
                <div class="btn-group">
                  <a class="btn btn--primary" href="events.html#${encodeURIComponent(ev.slug)}">
                    View Details &amp; Register ${ICONS.arrowRight}
                  </a>
                </div>
              </div>
            </article>
          `
        )
        .join('');

      eventsSlot.innerHTML = `
        <div class="container">
          <div class="section-header--split">
            <div>
              <span class="eyebrow">Happening Soon</span>
              <h2 class="section-title">Ongoing &amp; Upcoming Events</h2>
              <p class="section-lead">Join our active public sessions and collaborative learning programs.</p>
            </div>
            <a class="btn btn--outline" href="events.html">All Events ${ICONS.arrowRight}</a>
          </div>
          <div class="${ongoingEvents.length === 1 ? 'case-grid' : 'case-grid'}">${eventCards}</div>
        </div>
      `;
      eventsSlot.hidden = false;
    } else {
      eventsSlot.innerHTML = '';
      eventsSlot.hidden = true;
    }
  }

  // Featured Case Studies + Latest Portfolio Items (all from JSON)
  const casesSlot = document.getElementById('home-cases');
  if (casesSlot) {
    const featuredCards = home.featuredCaseStudies
      .map(
        (c) => `
          <article class="case-card">
            <a class="case-card__media" href="project.html?slug=${encodeURIComponent(c.slug)}" aria-label="${esc(c.title)}">
              <img src="${esc(c.image)}" alt="${esc(c.title)}" loading="lazy" width="720" height="450">
            </a>
            <div class="case-card__body">
              <div class="tag-row">
                <span class="badge badge--teal">${esc(c.label)}</span>
              </div>
              <h3 class="case-card__title">
                <a href="project.html?slug=${encodeURIComponent(c.slug)}">${esc(c.title)}</a>
              </h3>
              <p class="case-card__summary">${esc(c.summary)}</p>
              <a class="text-link" href="project.html?slug=${encodeURIComponent(c.slug)}">
                Read Case Study ${ICONS.arrowRight}
              </a>
            </div>
          </article>
        `
      )
      .join('');

    const recentItems = portfolio.items.slice(0, 3).map(renderPortfolioCard).join('');

    casesSlot.innerHTML = `
      <div class="container">
        <div class="section-header--split">
          <div>
            <span class="eyebrow">Featured Impact</span>
            <h2 class="section-title">Selected Case Studies</h2>
            <p class="section-lead">Real-world sustainability programs delivered alongside UN agencies, ministries, NGOs, and hospitality leaders.</p>
          </div>
          <a class="btn btn--outline" href="portfolio.html">See Our Complete Portfolio ${ICONS.arrowRight}</a>
        </div>
        <div class="case-grid">${featuredCards}</div>

        <div style="margin-top:clamp(3rem,6vw,4.5rem)">
          <div class="section-header--split">
            <div>
              <span class="eyebrow">Recent Work</span>
              <h2 class="section-title">Latest Portfolio Highlights</h2>
            </div>
            <a class="text-link" href="portfolio.html">Explore all ${portfolio.items.length} projects ${ICONS.arrowRight}</a>
          </div>
          <div class="portfolio-grid">${recentItems}</div>
        </div>
      </div>
    `;
  }

  // GYC Banner
  const gycSlot = document.getElementById('home-gyc');
  if (gycSlot) {
    const g = home.gycBanner;
    gycSlot.innerHTML = `
      <div class="container">
        <div class="feature-banner">
          <img class="feature-banner__bg" src="${esc(g.image)}" alt="Global Youth Conference on SDGs participants" loading="lazy" width="1200" height="600">
          <div class="feature-banner__overlay" aria-hidden="true"></div>
          <div class="feature-banner__content">
            <span class="eyebrow">${esc(g.eyebrow)}</span>
            <h2>${esc(g.heading)}</h2>
            <p>${esc(g.body)}</p>
            <div class="btn-group">
              <a class="btn btn--white" href="${esc(g.buttonHref)}" target="_blank" rel="noopener noreferrer">
                ${esc(g.buttonLabel)} ${ICONS.external}
              </a>
              <a class="btn btn--ghost-light" href="project.html?slug=global-youth-conference-sdgs">
                Read GYC Case Study
              </a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Bottom CTA
  const ctaSlot = document.getElementById('home-cta');
  if (ctaSlot) {
    const c = home.bottomCta;
    ctaSlot.innerHTML = `
      <div class="container">
        <div class="cta-band">
          <div>
            <h2>${esc(c.heading)}</h2>
            <p>${esc(c.body)}</p>
          </div>
          <div class="btn-group">
            <a class="btn btn--primary" href="${esc(c.buttonHref)}" target="_blank" rel="noopener noreferrer">
              ${esc(c.buttonLabel)} ${ICONS.arrowRight}
            </a>
            <a class="btn btn--outline" href="contact.html">Contact Details</a>
          </div>
        </div>
      </div>
    `;
  }
}

function renderAbout(site) {
  const a = site.aboutPage;

  const hero = document.getElementById('about-hero');
  if (hero) {
    hero.innerHTML = `
      <img class="page-hero__bg" src="${esc(a.heroImage)}" alt="" fetchpriority="high" width="1400" height="600">
      <div class="container page-hero__inner">
        <span class="eyebrow">${esc(a.eyebrow)}</span>
        <h1>${esc(a.heading)}</h1>
        <p>${esc(a.lead)}</p>
      </div>
    `;
  }

  const expertise = document.getElementById('about-expertise');
  if (expertise) {
    expertise.innerHTML = `
      <div class="container split-grid">
        <div>
          <span class="eyebrow">Capabilities</span>
          <h2 class="section-title">${esc(a.expertise.heading)}</h2>
          <p style="font-size:1.04rem;color:var(--color-body);margin-bottom:1.5rem">${esc(a.expertise.body)}</p>
          <a class="btn btn--blue" href="services.html">Explore Our Services ${ICONS.arrowRight}</a>
        </div>
        <div class="editorial-image">
          <img src="${esc(a.expertise.image)}" alt="${esc(a.expertise.imageAlt)}" loading="lazy" width="800" height="533">
        </div>
      </div>
    `;
  }

  const pillars = document.getElementById('about-pillars');
  if (pillars) {
    const cards = a.pillars
      .map(
        (p, idx) => `
          <article class="info-card">
            <div class="info-card__num">0${idx + 1}</div>
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.body)}</p>
          </article>
        `
      )
      .join('');
    pillars.innerHTML = `
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Our Foundation</span>
          <h2 class="section-title">How We Deliver Lasting Impact</h2>
        </div>
        <div class="three-col-grid">${cards}</div>
      </div>
    `;
  }

  renderCompanyProfileBanner(site);
}

function renderServices(site, servicesData) {
  const hero = document.getElementById('services-hero');
  if (hero) {
    hero.innerHTML = `
      <img class="page-hero__bg" src="${esc(servicesData.hero.image)}" alt="" fetchpriority="high" width="1400" height="600">
      <div class="container page-hero__inner">
        <span class="eyebrow">${esc(servicesData.hero.eyebrow)}</span>
        <h1>${esc(servicesData.hero.heading)}</h1>
        <p>${esc(servicesData.hero.lead)}</p>
      </div>
    `;
  }

  const list = document.getElementById('services-list');
  if (list) {
    const html = servicesData.categories
      .map((cat) => {
        const subItems = cat.items
          .map(
            (item) => `
              <article class="service-item">
                <h3>${esc(item.title)}</h3>
                <p>${esc(item.description)}</p>
              </article>
            `
          )
          .join('');
        return `
          <section class="service-category" id="${esc(cat.id)}">
            <div class="service-category__header">
              <div>
                <span class="eyebrow">Practice Area ${esc(cat.number)}</span>
                <h2 class="section-title">${esc(cat.title)}</h2>
                <p class="section-lead" style="color:var(--color-body)">${esc(cat.intro)}</p>
              </div>
              <div class="service-category__visual">
                <img src="${esc(cat.image)}" alt="${esc(cat.imageAlt)}" loading="lazy" width="600" height="400">
              </div>
            </div>
            <div class="service-items-grid">${subItems}</div>
          </section>
        `;
      })
      .join('');
    list.innerHTML = `<div class="container">${html}</div>`;
  }

  renderCompanyProfileBanner(site);
}

function renderPortfolioIndex(site, portfolioData) {
  const hero = document.getElementById('portfolio-hero');
  if (hero) {
    hero.innerHTML = `
      <img class="page-hero__bg" src="assets/images/about/hero.jpg" alt="" fetchpriority="high" width="1400" height="600">
      <div class="container page-hero__inner">
        <span class="eyebrow">${esc(portfolioData.meta.eyebrow)}</span>
        <h1>${esc(portfolioData.meta.title)}</h1>
        <p>${esc(portfolioData.meta.intro)}</p>
      </div>
    `;
  }

  const filtersEl = document.getElementById('portfolio-filters');
  const searchInput = document.getElementById('portfolio-search');
  const gridEl = document.getElementById('portfolio-grid');
  const countEl = document.getElementById('portfolio-count');
  if (!filtersEl || !gridEl) return;

  const categories = ['All', ...new Set(portfolioData.items.map((item) => item.category))];
  let activeCategory = 'All';
  let query = '';

  function renderControls() {
    filtersEl.innerHTML = categories
      .map(
        (cat) => `
          <button type="button" class="filter-btn" data-category="${esc(cat)}" aria-pressed="${cat === activeCategory ? 'true' : 'false'}">
            ${esc(cat)}
          </button>
        `
      )
      .join('');
  }

  function renderItems() {
    const q = query.trim().toLowerCase();
    const filtered = portfolioData.items.filter((item) => {
      const catMatch = activeCategory === 'All' || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.subtitle,
        item.client,
        item.location,
        item.summary,
        item.category,
        ...(item.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${portfolioData.items.length} projects`;
    }

    if (filtered.length === 0) {
      gridEl.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1">
          <p style="font-weight:600;color:var(--color-ink);margin-bottom:0.4rem">No matching projects found</p>
          <p>Try clearing the search query or selecting a different category.</p>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = filtered.map(renderPortfolioCard).join('');
  }

  filtersEl.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-category]');
    if (!btn) return;
    activeCategory = btn.dataset.category;
    renderControls();
    renderItems();
  });

  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      query = event.target.value;
      renderItems();
    });
  }

  renderControls();
  renderItems();
  renderCompanyProfileBanner(site);
}

function renderProjectDetail(site, portfolioData) {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  const item = portfolioData.items.find((p) => p.slug === slug) || portfolioData.items[0];

  if (!item) return;

  document.title = `${item.title} — Precious Island`;

  const hero = document.getElementById('project-hero');
  if (hero) {
    hero.innerHTML = `
      <img class="page-hero__bg" src="${esc(item.heroImage || item.image)}" alt="" fetchpriority="high" width="1400" height="600">
      <div class="container page-hero__inner">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="portfolio.html">Portfolio</a>
          <span aria-hidden="true">/</span>
          <span>${esc(item.category)}</span>
        </nav>
        <h1>${esc(item.title)}</h1>
        ${item.subtitle ? `<p>${esc(item.subtitle)}</p>` : ''}
      </div>
    `;
  }

  const bodySlot = document.getElementById('project-content');
  if (bodySlot) {
    const sectionsHtml = (item.sections || [])
      .map((sec) => {
        const paragraphs = (sec.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('');
        const bullets =
          sec.bullets && sec.bullets.length
            ? `<ul class="prose-list">${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
            : '';
        return `
          <section class="prose-section">
            <h2>${esc(sec.heading)}</h2>
            ${paragraphs}
            ${bullets}
          </section>
        `;
      })
      .join('');

    const galleryHtml =
      item.gallery && item.gallery.length
        ? `
          <div class="project-gallery">
            ${item.gallery
              .map(
                (g) => `
                  <figure class="gallery-figure">
                    <img src="${esc(g.src)}" alt="${esc(g.alt || item.title)}" loading="lazy">
                    ${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}
                  </figure>
                `
              )
              .join('')}
          </div>
        `
        : '';

    const tagsHtml = (item.tags || [])
      .map((t) => `<span class="badge badge--neutral">${esc(t)}</span>`)
      .join('');

    const externalCta = item.externalLink
      ? `<a class="btn btn--blue" href="${esc(item.externalLink.url)}" target="_blank" rel="noopener noreferrer">${esc(item.externalLink.label)} ${ICONS.external}</a>`
      : '';

    bodySlot.innerHTML = `
      <div class="container container--narrow">
        <div class="project-meta-grid">
          <div>
            <div class="project-meta__label">Client / Partner</div>
            <div class="project-meta__value">${esc(item.client)}</div>
          </div>
          <div>
            <div class="project-meta__label">Location</div>
            <div class="project-meta__value">${esc(item.location)}</div>
          </div>
          <div>
            <div class="project-meta__label">Timeline</div>
            <div class="project-meta__value">${esc(item.dateRange)}</div>
          </div>
          <div>
            <div class="project-meta__label">Practice Area</div>
            <div class="project-meta__value">${esc(item.category)}</div>
          </div>
        </div>

        <div class="project-cover">
          <img src="${esc(item.image)}" alt="${esc(item.imageAlt || item.title)}" width="900" height="560">
        </div>

        ${item.highlight ? `<blockquote class="highlight-quote">“${esc(item.highlight)}”</blockquote>` : ''}

        ${sectionsHtml}
        ${galleryHtml}

        ${tagsHtml ? `<div class="tag-row" style="margin-bottom:2.25rem">${tagsHtml}</div>` : ''}

        <div class="cta-band">
          <div>
            <h3>${esc(item.ctaHeading || 'Interested in partnering with Precious Island?')}</h3>
            <p>Reach out to our Bali team to discuss your program or event in Indonesia.</p>
          </div>
          <div class="btn-group">
            ${externalCta}
            <a class="btn btn--primary" href="${esc(site.contact.whatsappUrl)}" target="_blank" rel="noopener noreferrer">
              Contact Us Today ${ICONS.arrowRight}
            </a>
            <a class="btn btn--outline" href="portfolio.html">Explore Other Projects</a>
          </div>
        </div>
      </div>
    `;
  }

  const relatedSlot = document.getElementById('related-projects');
  if (relatedSlot) {
    const others = portfolioData.items.filter((p) => p.slug !== item.slug).slice(0, 3);
    relatedSlot.innerHTML = `
      <div class="container">
        <div class="section-header--split">
          <div>
            <span class="eyebrow">More Impact</span>
            <h2 class="section-title">Explore Other Projects</h2>
          </div>
          <a class="text-link" href="portfolio.html">View all portfolio items ${ICONS.arrowRight}</a>
        </div>
        <div class="portfolio-grid">${others.map(renderPortfolioCard).join('')}</div>
      </div>
    `;
  }
}

function renderEvents(site, data) {
  const hero = document.getElementById('events-hero');
  if (hero) {
    hero.innerHTML = `
      <img class="page-hero__bg" src="assets/images/events/couple-backdrop.png" alt="" fetchpriority="high" width="1400" height="600">
      <div class="container page-hero__inner">
        <span class="eyebrow">${esc(data.hero.eyebrow)}</span>
        <h1>${esc(data.hero.heading)}</h1>
        <p>${esc(data.hero.lead)}</p>
      </div>
    `;
  }

  const allEvents = data.events || [];
  const ongoing = allEvents.filter(isEventOngoing);
  const past = allEvents.filter((ev) => !isEventOngoing(ev));

  const ongoingSlot = document.getElementById('events-ongoing');
  if (ongoingSlot) {
    if (ongoing.length > 0) {
      const blocksHtml = ongoing
        .map((ev, index) => {
          const formId = `event-reg-form-${index}`;
          const statusId = `event-form-status-${index}`;
          const sessionsHtml = (ev.sessions || [])
            .map(
              (s) => `
                <article class="session-card">
                  <div class="session-card__num">${esc(s.number)}</div>
                  <h4>${esc(s.title)}</h4>
                  <p>${esc(s.description)}</p>
                </article>
              `
            )
            .join('');

          const toolsHtml = (ev.tools || []).map((t) => `<li>${esc(t)}</li>`).join('');

          const facilitatorsHtml = (ev.facilitators || [])
            .map(
              (f) => `
                <div class="speaker-card">
                  <img src="${esc(f.photo)}" alt="${esc(f.name)}" loading="lazy" width="60" height="60">
                  <div>
                    <strong>${esc(f.name)}</strong>
                    <span>${esc(f.role)}</span>
                  </div>
                </div>
              `
            )
            .join('');

          const pricingHtml = (ev.pricing || [])
            .map(
              (p) => `
                <article class="pricing-card ${p.highlighted ? 'pricing-card--featured' : ''}">
                  <span class="badge ${p.highlighted ? 'badge--teal' : ''}">${esc(p.tier)}</span>
                  <div class="pricing-card__price">${esc(p.price)}</div>
                  <div class="pricing-card__unit">${esc(p.unit)}</div>
                  <p style="font-size:0.9rem">${esc(p.note)}</p>
                </article>
              `
            )
            .join('');

          return `
            <article id="${esc(ev.slug)}" style="${index > 0 ? 'margin-top:4rem;padding-top:4rem;border-top:1px solid var(--color-border)' : ''}">
              <div class="split-grid" style="margin-bottom:2.5rem">
                <div>
                  <div class="tag-row" style="margin-bottom:0.85rem">
                    <span class="badge badge--teal">Ongoing / Upcoming</span>
                    ${ev.badge ? `<span class="badge">${esc(ev.badge)}</span>` : ''}
                  </div>
                  <h2 class="section-title">${esc(ev.title)}</h2>
                  ${ev.subtitle ? `<p style="font-family:var(--font-display);font-weight:600;color:var(--color-primary);font-size:1.1rem;margin-bottom:0.85rem">${esc(ev.subtitle)}</p>` : ''}
                  <p style="margin-bottom:1.25rem">${esc(ev.description)}</p>
                  ${ev.promoNote ? `<p class="form-note" style="margin-bottom:1.5rem">${esc(ev.promoNote)}</p>` : ''}
                  <div class="project-meta-grid" style="margin-bottom:1.5rem">
                    <div>
                      <div class="project-meta__label">Schedule</div>
                      <div class="project-meta__value">${esc(ev.dateDisplay)}${ev.time ? `<br>${esc(ev.time)}` : ''}</div>
                    </div>
                    <div>
                      <div class="project-meta__label">Venue</div>
                      <div class="project-meta__value">${esc(ev.venue)}${ev.address ? `<br><span style="font-weight:400;color:var(--color-muted)">${esc(ev.address)}</span>` : ''}</div>
                    </div>
                  </div>
                  ${facilitatorsHtml ? `<div class="speakers-row">${facilitatorsHtml}</div>` : ''}
                </div>
                <div class="editorial-image">
                  <img src="${esc(ev.image)}" alt="${esc(ev.title)}" loading="lazy" width="800" height="533">
                </div>
              </div>

              ${
                sessionsHtml
                  ? `
                    <div style="margin-bottom:2.5rem">
                      <span class="eyebrow">Program Sessions</span>
                      <h3 class="section-title" style="font-size:1.65rem">Agenda &amp; Curriculum</h3>
                      <div class="session-grid">${sessionsHtml}</div>
                    </div>
                  `
                  : ''
              }

              <div class="split-grid" style="align-items:start">
                <div>
                  ${
                    toolsHtml
                      ? `
                        <span class="eyebrow">Included Materials</span>
                        <h3 style="font-size:1.45rem;margin-bottom:0.85rem">What You’ll Receive</h3>
                        <ul class="prose-list" style="margin-bottom:2rem">${toolsHtml}</ul>
                      `
                      : ''
                  }
                  ${pricingHtml ? `<div class="pricing-grid">${pricingHtml}</div>` : ''}
                </div>

                <div class="form-card">
                  <h3 style="font-size:1.35rem;margin-bottom:0.4rem">Register via WhatsApp</h3>
                  <p class="form-note" style="margin-bottom:1.25rem">Fill in your details below to send a pre-filled registration message directly to Admin Precious Island.</p>
                  <form id="${formId}" data-event-title="${esc(ev.title)}" class="form-grid">
                    <div class="field">
                      <label for="${formId}-type">Registration Type</label>
                      <select id="${formId}-type" name="type" required>
                        <option value="Individual (1 pax)">Individual (1 pax)</option>
                        <option value="Couple / Pair (2 pax)">Couple / Pair (2 pax)</option>
                        <option value="Group (3+ pax)">Group (3+ pax)</option>
                      </select>
                    </div>
                    <div class="field">
                      <label for="${formId}-name">Full Name</label>
                      <input id="${formId}-name" name="name" type="text" required autocomplete="name" placeholder="Your full name">
                    </div>
                    <div class="field">
                      <label for="${formId}-phone">Phone / WhatsApp Number</label>
                      <input id="${formId}-phone" name="phone" type="tel" required autocomplete="tel" placeholder="+62 8xx xxxx xxxx">
                    </div>
                    <div class="field">
                      <label for="${formId}-email">Email</label>
                      <input id="${formId}-email" name="email" type="email" required autocomplete="email" placeholder="name@email.com">
                    </div>
                    <button class="btn btn--primary" type="submit">Register via WhatsApp ${ICONS.arrowRight}</button>
                    <div id="${statusId}" class="status-banner" role="status" hidden></div>
                  </form>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      ongoingSlot.innerHTML = `<div class="container">${blocksHtml}</div>`;

      ongoing.forEach((ev, index) => {
        const form = document.getElementById(`event-reg-form-${index}`);
        const status = document.getElementById(`event-form-status-${index}`);
        form?.addEventListener('submit', (event) => {
          event.preventDefault();
          const fd = new FormData(form);
          const msg = [
            `Hello Admin Precious Island, I would like to register for "${ev.title}":`,
            `- Category: ${fd.get('type')}`,
            `- Name: ${fd.get('name')}`,
            `- WhatsApp: ${fd.get('phone')}`,
            `- Email: ${fd.get('email')}`,
          ].join('\n');
          window.open(`${site.contact.whatsappUrl}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
          if (status) {
            status.textContent = 'Opening WhatsApp with your pre-filled registration message.';
            status.hidden = false;
          }
        });
      });
    } else {
      ongoingSlot.innerHTML = `
        <div class="container">
          <div class="cta-band">
            <div>
              <span class="eyebrow">Current Schedule</span>
              <h2>No Upcoming Public Events Right Now</h2>
              <p>We currently focus on partner-led sustainability programs and bespoke corporate or institutional trainings. Reach out if you’d like Precious Island to design or organize a custom event in Indonesia.</p>
            </div>
            <div class="btn-group">
              <a class="btn btn--primary" href="${esc(site.contact.whatsappUrl)}?text=${encodeURIComponent('Hello Precious Island, I would like to inquire about organizing an event or training with your team.')}" target="_blank" rel="noopener noreferrer">
                Request a Custom Event ${ICONS.arrowRight}
              </a>
              <a class="btn btn--outline" href="services.html#conference-event-organizing">Event Services</a>
            </div>
          </div>
        </div>
      `;
    }
  }

  const pastSlot = document.getElementById('events-past');
  if (pastSlot) {
    if (past.length === 0) {
      pastSlot.hidden = true;
      return;
    }

    const cardsHtml = past
      .map((ev) => {
        const speakers = (ev.facilitators || [])
          .map(
            (f) => `
              <div class="speaker-card" style="min-width:200px;padding:0.75rem 1rem">
                <img src="${esc(f.photo)}" alt="${esc(f.name)}" loading="lazy" width="48" height="48" style="width:48px;height:48px">
                <div>
                  <strong>${esc(f.name)}</strong>
                  <span>${esc(f.role)}</span>
                </div>
              </div>
            `
          )
          .join('');

        return `
          <article class="case-card" id="${esc(ev.slug)}">
            <div class="case-card__media">
              <img src="${esc(ev.image)}" alt="${esc(ev.title)}" loading="lazy" width="720" height="450">
            </div>
            <div class="case-card__body">
              <div class="tag-row">
                <span class="badge badge--neutral">Past Event</span>
                ${ev.badge ? `<span class="badge">${esc(ev.badge)}</span>` : ''}
              </div>
              <h3 class="case-card__title">${esc(ev.title)}</h3>
              ${ev.subtitle ? `<p style="font-weight:600;color:var(--color-primary);font-size:0.94rem;margin-bottom:0.65rem">${esc(ev.subtitle)}</p>` : ''}
              <p class="case-card__summary">${esc(ev.description)}</p>
              <div class="case-card__meta">
                <span class="meta-item">${ICONS.calendar}<span>${esc(ev.dateDisplay)}${ev.time ? ` &middot; ${esc(ev.time)}` : ''}</span></span>
                <span class="meta-item">${ICONS.pin}<span>${esc(ev.venue)}</span></span>
              </div>
              ${speakers ? `<div class="speakers-row" style="margin-bottom:1.35rem">${speakers}</div>` : ''}
              <a class="btn btn--outline" href="${esc(site.contact.whatsappUrl)}?text=${encodeURIComponent(`Hello Precious Island, I would like to inquire about a future edition of "${ev.title}".`)}" target="_blank" rel="noopener noreferrer">
                Inquire About Future Editions ${ICONS.arrowRight}
              </a>
            </div>
          </article>
        `;
      })
      .join('');

    pastSlot.hidden = false;
    pastSlot.innerHTML = `
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Archive</span>
          <h2 class="section-title">Past Events</h2>
          <p class="section-lead">Highlights from previous public events, HR forums, and collaborative learning series hosted by Precious Island.</p>
        </div>
        <div class="case-grid">${cardsHtml}</div>
      </div>
    `;
  }
}

function renderContact(site) {
  const c = site.contactPage;
  const hero = document.getElementById('contact-hero');
  if (hero) {
    hero.innerHTML = `
      <img class="page-hero__bg" src="${esc(c.heroImage)}" alt="" fetchpriority="high" width="1400" height="600">
      <div class="container page-hero__inner">
        <span class="eyebrow">${esc(c.eyebrow)}</span>
        <h1>${esc(c.heading)}</h1>
        <p>${esc(c.lead)}</p>
      </div>
    `;
  }

  const slot = document.getElementById('contact-content');
  if (!slot) return;

  const addressHtml = site.contact.addressLines.map((line) => esc(line)).join('<br>');
  const socialsHtml = site.contact.socials
    .map(
      (s) =>
        `<a class="btn btn--outline" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)} ${ICONS.external}</a>`
    )
    .join('');

  slot.innerHTML = `
    <div class="container">
      <div class="contact-grid">
        <div>
          <span class="eyebrow">Direct Channels</span>
          <h2 class="section-title">Connect With Our Bali Team</h2>
          <p style="color:var(--color-body)">Whether you are planning an international conference, a sustainability coaching program, or an organizational assessment in Indonesia, we would love to hear from you.</p>

          <ul class="contact-list">
            <li>
              <span class="contact-icon">${ICONS.pin}</span>
              <div>
                <div class="project-meta__label">Office Address</div>
                <div>${addressHtml}</div>
              </div>
            </li>
            <li>
              <span class="contact-icon">${ICONS.phone}</span>
              <div>
                <div class="project-meta__label">WhatsApp &amp; Phone</div>
                <a href="${esc(site.contact.whatsappUrl)}" target="_blank" rel="noopener noreferrer">${esc(site.contact.phoneDisplay)}</a>
              </div>
            </li>
            <li>
              <span class="contact-icon">${ICONS.mail}</span>
              <div>
                <div class="project-meta__label">Email</div>
                <a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a>
              </div>
            </li>
          </ul>

          <div class="btn-group">${socialsHtml}</div>
        </div>

        <div class="form-card">
          <h3 style="font-size:1.35rem;margin-bottom:0.4rem">Start a Conversation</h3>
          <p class="form-note" style="margin-bottom:1.25rem">Compose your project brief below and send it immediately via WhatsApp or your preferred email client.</p>
          <form id="contact-inquiry-form" class="form-grid">
            <div class="field">
              <label for="c-name">Your Name</label>
              <input id="c-name" name="name" type="text" required autocomplete="name" placeholder="Full name">
            </div>
            <div class="field">
              <label for="c-org">Organization</label>
              <input id="c-org" name="org" type="text" autocomplete="organization" placeholder="Company, NGO, or Institution">
            </div>
            <div class="field">
              <label for="c-topic">Area of Interest</label>
              <select id="c-topic" name="topic">
                <option value="Project Management & Implementation">Project Management &amp; Implementation</option>
                <option value="Conference & Event Organizing">Conference &amp; Event Organizing</option>
                <option value="Training & Capacity Building">Training &amp; Capacity Building</option>
                <option value="Interpreting, Translation & Advisory">Interpreting, Translation &amp; Advisory</option>
                <option value="General Partnership">General Partnership</option>
              </select>
            </div>
            <div class="field">
              <label for="c-message">Project Details</label>
              <textarea id="c-message" name="message" rows="4" required placeholder="Tell us about your goals, timeline, and location in Indonesia..."></textarea>
            </div>
            <div class="btn-group">
              <button class="btn btn--primary" type="submit" data-channel="whatsapp">Send via WhatsApp ${ICONS.arrowRight}</button>
              <button class="btn btn--outline" type="button" id="contact-email-btn">Open in Email Client</button>
            </div>
            <div id="contact-form-status" class="status-banner" role="status" hidden></div>
          </form>
        </div>
      </div>

      <div class="map-frame">
        <iframe
          src="${esc(site.contact.mapEmbedUrl)}"
          title="Precious Island Office Location — Jalan Karang Mas, Jimbaran, Bali"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
    </div>
  `;

  const form = document.getElementById('contact-inquiry-form');
  const emailBtn = document.getElementById('contact-email-btn');
  const status = document.getElementById('contact-form-status');

  function buildMessage() {
    const fd = new FormData(form);
    return [
      `Hello Precious Island,`,
      ``,
      `Name: ${fd.get('name') || '-'}`,
      `Organization: ${fd.get('org') || '-'}`,
      `Topic: ${fd.get('topic') || '-'}`,
      ``,
      `Message:`,
      `${fd.get('message') || ''}`,
    ].join('\n');
  }

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const url = `${site.contact.whatsappUrl}?text=${encodeURIComponent(buildMessage())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    if (status) {
      status.textContent = 'Opening WhatsApp with your inquiry message.';
      status.hidden = false;
    }
  });

  emailBtn?.addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    const subject = `Inquiry: ${fd.get('topic')} — ${fd.get('org') || fd.get('name')}`;
    window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildMessage())}`;
    if (status) {
      status.textContent = 'Opening your email client with a pre-filled inquiry.';
      status.hidden = false;
    }
  });
}

async function boot() {
  const page = document.body.dataset.page || 'home';
  try {
    const site = await initShell(page);

    if (page === 'home') {
      const [portfolio, events] = await Promise.all([
        loadJSON('./data/portfolio.json'),
        loadJSON('./data/events.json'),
      ]);
      renderHome(site, portfolio, events);
    } else if (page === 'about') {
      renderAbout(site);
    } else if (page === 'services') {
      const services = await loadJSON('./data/services.json');
      renderServices(site, services);
    } else if (page === 'portfolio') {
      const portfolio = await loadJSON('./data/portfolio.json');
      renderPortfolioIndex(site, portfolio);
    } else if (page === 'project') {
      const portfolio = await loadJSON('./data/portfolio.json');
      renderProjectDetail(site, portfolio);
    } else if (page === 'events') {
      const events = await loadJSON('./data/events.json');
      renderEvents(site, events);
    } else if (page === 'contact') {
      renderContact(site);
    }
  } catch (error) {
    console.error('Failed to render Precious Island page:', error);
    const main = document.querySelector('main');
    if (main) {
      main.innerHTML = `
        <section class="section">
          <div class="container container--narrow">
            <div class="empty-state">
              <h2>Content failed to load</h2>
              <p>Please reload the page or serve this static site over HTTP/HTTPS.</p>
            </div>
          </div>
        </section>
      `;
    }
  }
}

boot();
