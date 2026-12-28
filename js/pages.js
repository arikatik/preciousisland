/**
 * Precious Island — Page-Specific Interactive Hydration & Dynamic Fallbacks
 * Pre-rendered static HTML is already present for SEO & AI crawlers; this module
 * hydrates live client behaviors (Bali-date Events expiration, Portfolio filtering/search,
 * WhatsApp/Email form handlers, and query-string fallback on project.html).
 */

import {
  ICONS,
  esc,
  initShell,
  loadJSON,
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

function hydrateHomeEvents(eventsData) {
  const eventsSlot = document.getElementById('home-events');
  if (!eventsSlot) return;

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
        <div class="case-grid">${eventCards}</div>
      </div>
    `;
    eventsSlot.hidden = false;
  } else {
    eventsSlot.innerHTML = '';
    eventsSlot.hidden = true;
  }
}

function hydratePortfolioIndex(portfolioData) {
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
}

function hydrateProjectFallback(site, portfolioData) {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  if (slug && portfolioData.items.some((p) => p.slug === slug)) {
    window.location.replace(`projects/${encodeURIComponent(slug)}.html`);
    return;
  }
  const first = portfolioData.items[0];
  if (first) {
    window.location.replace(`projects/${encodeURIComponent(first.slug)}.html`);
  }
}

function hydrateEvents(site, data) {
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
  if (pastSlot && past.length === 0) {
    pastSlot.hidden = true;
  }
}

function hydrateContactForm(site) {
  const form = document.getElementById('contact-inquiry-form');
  const emailBtn = document.getElementById('contact-email-btn');
  const status = document.getElementById('contact-form-status');
  if (!form) return;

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

  form.addEventListener('submit', (event) => {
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

function hydratePartnersCarousel() {
  const marquee = document.getElementById('partners-marquee');
  const toggleBtn = document.getElementById('partners-carousel-toggle');
  if (!marquee || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const paused = marquee.classList.toggle('is-paused');
    toggleBtn.textContent = paused ? 'Play sliding' : 'Pause sliding';
  });
}

async function boot() {
  const page = document.body.dataset.page || 'home';
  try {
    const site = await initShell(page);

    if (page === 'home') {
      hydratePartnersCarousel();
      const events = await loadJSON('data/events.json');
      hydrateHomeEvents(events);
    } else if (page === 'portfolio') {
      const portfolio = await loadJSON('data/portfolio.json');
      hydratePortfolioIndex(portfolio);
    } else if (page === 'project-redirect') {
      const portfolio = await loadJSON('data/portfolio.json');
      hydrateProjectFallback(site, portfolio);
    } else if (page === 'events') {
      const events = await loadJSON('data/events.json');
      hydrateEvents(site, events);
    } else if (page === 'contact') {
      hydrateContactForm(site);
    }
  } catch (error) {
    console.error('Hydration notice:', error);
  }
}

boot();
