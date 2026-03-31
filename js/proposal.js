/* ============================================================
   RedCube Creative — Proposal Builder  (proposal.js)
   Depends on: CONFIG (config.js), EmailJS SDK
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     DEFAULT FALLBACK DATA
     Mirrors all content described in the brief. Used whenever
     the backend API is unreachable or CONFIG.use_fallback_only.
  ---------------------------------------------------------- */
  const FALLBACK_DATA = {
    services: [
      {
        id: 'web',
        name: 'Web Design',
        emoji: '🌐',
        iconBg: '#1a2535',
        iconColor: '#6aabea',
        packages: [
          {
            id: 'web-a',
            tier: 'Option A',
            name: 'Standard Website',
            price: 295,
            priceType: 'monthly',   // 'monthly' | 'onetime'
            setupFee: 0,
            featured: false,
            tagline: 'Everything you need to get online and growing.',
            video_url: null,
            deliverables: [
              'Full website rebuild (up to 12 pages)',
              'Mobile-first responsive design',
              'Core SEO foundation + Analytics',
              'Managed hosting, SSL, CDN',
              'Security monitoring + backups',
              '1 content update/month',
            ],
            columnAddons: [
              { id: 'web-a-a1', name: 'Extra update/month', price: 100, priceType: 'monthly' },
            ],
          },
          {
            id: 'web-b',
            tier: 'Option B',
            name: 'Premium w/ Local SEO',
            price: 795,
            priceType: 'monthly',
            setupFee: 0,
            featured: false,
            tagline: 'Dominate local search results in your city.',
            video_url: null,
            deliverables: [
              'Everything in Standard Website',
              'Local SEO strategy + city pages',
              'Google Business Profile setup',
              'Keyword strategy + rank tracking',
              'Monthly SEO report',
              'Unlimited content updates',
            ],
            columnAddons: [
              { id: 'web-b-a1', name: 'Blog content (2 posts/mo)', price: 200, priceType: 'monthly' },
            ],
          },
          {
            id: 'web-c',
            tier: 'Option C',
            name: 'Premium w/ Regional SEO',
            price: 1195,
            priceType: 'monthly',
            setupFee: 0,
            featured: true,
            tagline: 'Multi-city reach with a full content engine.',
            video_url: null,
            deliverables: [
              'Everything in Local SEO',
              'Multi-city regional targeting',
              'Content strategy + 3 blog posts/mo',
              'Backlink outreach (10 links/mo)',
              'Unlimited content updates',
            ],
            columnAddons: [
              { id: 'web-c-a1', name: 'Extra blog content (2 posts/mo)', price: 300, priceType: 'monthly' },
            ],
          },
        ],
        sharedAddons: [
          { id: 'web-sa1', name: 'E-commerce store', description: 'Full WooCommerce or Shopify storefront integration.', price: 150, priceType: 'monthly' },
          { id: 'web-sa2', name: 'Booking system', description: 'Online appointment scheduling with calendar sync.', price: 75, priceType: 'monthly' },
          { id: 'web-sa3', name: 'Copywriting (per page)', description: 'Professional on-brand copy written for you.', price: 400, priceType: 'onetime' },
          { id: 'web-sa4', name: 'Logo refresh', description: 'Refined logomark and brand colour palette update.', price: 200, priceType: 'onetime' },
        ],
      },
      {
        id: 'video',
        name: 'Video Production',
        emoji: '🎬',
        iconBg: '#1e1a30',
        iconColor: '#9d98e8',
        packages: [
          {
            id: 'vid-good',
            tier: 'Good',
            name: 'Essential',
            price: 2500,
            priceType: 'onetime',
            setupFee: null,
            featured: false,
            tagline: 'A polished brand story to kick off your video presence.',
            video_url: null,
            deliverables: [
              '1 brand video (up to 90 sec)',
              '2 rounds of revisions',
              'Raw footage delivery',
              '1 social media cut (vertical)',
            ],
            columnAddons: [
              { id: 'vid-g-a1', name: 'Extra revision round', price: 250, priceType: 'onetime' },
              { id: 'vid-g-a2', name: '2 extra social cuts', price: 300, priceType: 'onetime' },
            ],
          },
          {
            id: 'vid-better',
            tier: 'Better',
            name: 'Professional',
            price: 5500,
            priceType: 'onetime',
            setupFee: null,
            featured: false,
            tagline: 'Multi-video storytelling with motion graphics and music.',
            video_url: null,
            deliverables: [
              '2 brand videos (up to 90 sec ea.)',
              'Motion graphics / lower thirds',
              '3 rounds of revisions',
              '3 social media cuts',
              'Music licensing included',
            ],
            columnAddons: [
              { id: 'vid-b-a1', name: 'Behind-the-scenes reel', price: 400, priceType: 'onetime' },
              { id: 'vid-b-a2', name: 'Extra social cut', price: 150, priceType: 'onetime' },
            ],
          },
          {
            id: 'vid-best',
            tier: 'Best',
            name: 'Premium',
            price: 9500,
            priceType: 'onetime',
            setupFee: null,
            featured: true,
            tagline: 'The full cinematic treatment with unlimited revisions.',
            video_url: null,
            deliverables: [
              '3 brand videos (up to 90 sec ea.)',
              'Full motion graphics package',
              'Unlimited revisions (in scope)',
              '6 social media cuts + 1 filming day',
            ],
            columnAddons: [
              { id: 'vid-be-a1', name: 'Additional filming day', price: 800, priceType: 'onetime' },
              { id: 'vid-be-a2', name: 'Drone footage', price: 600, priceType: 'onetime' },
            ],
          },
        ],
        sharedAddons: [
          { id: 'vid-sa1', name: 'Testimonial video edit', description: 'Edit client testimonial footage into a polished 60-sec video.', price: 400, priceType: 'onetime' },
          { id: 'vid-sa2', name: 'Event recap video', description: 'Highlight reel from your event, up to 2 minutes.', price: 500, priceType: 'onetime' },
          { id: 'vid-sa3', name: 'Product demo video', description: 'Clean walkthrough of a product or service.', price: 350, priceType: 'onetime' },
          { id: 'vid-sa4', name: 'Instagram Reel pack (5)', description: '5 short-form vertical reels optimised for Instagram/TikTok.', price: 300, priceType: 'onetime' },
        ],
      },
      {
        id: 'photo',
        name: 'Photography',
        emoji: '📷',
        iconBg: '#1a2520',
        iconColor: '#5dca8a',
        packages: [
          {
            id: 'photo-good',
            tier: 'Good',
            name: 'Half-Day Session',
            price: 800,
            priceType: 'onetime',
            setupFee: null,
            featured: false,
            tagline: 'Essential imagery for your brand, delivered fast.',
            video_url: null,
            deliverables: [
              'Up to 3 hrs on-site',
              '40 edited images delivered',
              'Online gallery + download',
              '7-day turnaround',
            ],
            columnAddons: [
              { id: 'ph-g-a1', name: 'Rush 48-hr delivery', price: 150, priceType: 'onetime' },
              { id: 'ph-g-a2', name: '20 extra edited images', price: 100, priceType: 'onetime' },
            ],
          },
          {
            id: 'photo-better',
            tier: 'Better',
            name: 'Full-Day Session',
            price: 1500,
            priceType: 'onetime',
            setupFee: null,
            featured: false,
            tagline: 'A full day of shooting across multiple looks and locations.',
            video_url: null,
            deliverables: [
              'Up to 6 hrs on-site',
              '80 edited images delivered',
              'Multiple locations/setups',
              'Online gallery + download',
              '7-day turnaround',
            ],
            columnAddons: [
              { id: 'ph-b-a1', name: 'Rush 48-hr delivery', price: 150, priceType: 'onetime' },
              { id: 'ph-b-a2', name: '20 extra edited images', price: 100, priceType: 'onetime' },
            ],
          },
          {
            id: 'photo-best',
            tier: 'Best',
            name: 'Brand Photography Suite',
            price: 2800,
            priceType: 'onetime',
            setupFee: null,
            featured: true,
            tagline: 'Two days. 150+ images. Your brand, fully captured.',
            video_url: null,
            deliverables: [
              '2-day shoot (up to 10 hrs)',
              '150+ edited images delivered',
              'Headshots + team + product',
              'Lifestyle / behind-the-scenes',
              'Online gallery + download',
            ],
            columnAddons: [
              { id: 'ph-be-a1', name: 'Aerial/drone photos', price: 300, priceType: 'onetime' },
              { id: 'ph-be-a2', name: 'Additional team member', price: 200, priceType: 'onetime' },
            ],
          },
        ],
        sharedAddons: [
          { id: 'ph-sa1', name: 'Executive headshots', description: 'Individual session with 10 edited headshot deliverables.', price: 250, priceType: 'onetime' },
          { id: 'ph-sa2', name: 'Product photography', description: 'Studio or lifestyle product shots (up to 10 SKUs).', price: 450, priceType: 'onetime' },
          { id: 'ph-sa3', name: 'Real estate photography', description: 'Interior + exterior shoot with HDR editing.', price: 350, priceType: 'onetime' },
          { id: 'ph-sa4', name: 'Social media sizing pack', description: 'All images exported and sized for every major platform.', price: 180, priceType: 'onetime' },
        ],
      },
    ],
    config: {
      admin_email: 'hello@redcube.co',
      admin_phone: '(678) 877-0609',
      intro_text: 'Thank you for the opportunity to put together this proposal. Below you\'ll find tailored service options built around your goals. Select the packages that fit best — then save or email your selections and we\'ll be in touch.',
      company_name: 'RedCube Creative',
    },
  };

  /* ----------------------------------------------------------
     STATE
  ---------------------------------------------------------- */
  const state = {
    // Intake form data
    lead: {
      company: '',
      website: '',
      contact_name: '',
      contact_email: '',
      contact_phone: '',
      address: '',
      source: '',
    },

    // Loaded data (from API or fallback)
    services: [],
    appConfig: {},

    // Selections: { [serviceId]: packageId | null }
    selectedPackages: {},

    // Checked column add-ons: { [addonId]: true }
    checkedColumnAddons: {},

    // Checked shared add-ons: { [addonId]: true }
    checkedSharedAddons: {},

    // Active services (toggle buttons)
    activeServices: new Set(),
  };

  /* ----------------------------------------------------------
     HELPERS
  ---------------------------------------------------------- */
  function formatMoney(n) {
    return '$' + Number(n).toLocaleString('en-US');
  }

  function today() {
    return new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  function el(id) { return document.getElementById(id); }

  function qs(selector, ctx) { return (ctx || document).querySelector(selector); }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ----------------------------------------------------------
     EMBED MODE
  ---------------------------------------------------------- */
  (function checkEmbedMode() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === 'true') {
      document.body.classList.add('embed-mode');
    }
  })();

  /* ----------------------------------------------------------
     API — Load packages & config
  ---------------------------------------------------------- */
  async function loadData() {
    if (CONFIG.use_fallback_only) {
      applyData(FALLBACK_DATA);
      return;
    }

    try {
      const [pkgRes, cfgRes] = await Promise.all([
        fetch(CONFIG.api_base_url + '/packages', { signal: AbortSignal.timeout(5000) }),
        fetch(CONFIG.api_base_url + '/config',   { signal: AbortSignal.timeout(5000) }),
      ]);

      if (!pkgRes.ok || !cfgRes.ok) throw new Error('API error');

      const pkgData = await pkgRes.json();
      const cfgData = await cfgRes.json();

      applyData({ services: pkgData.services || [], config: cfgData });
    } catch (_err) {
      // Silent fallback — page always loads
      applyData(FALLBACK_DATA);
    }
  }

  function applyData(data) {
    state.services  = data.services  || FALLBACK_DATA.services;
    state.appConfig = data.config    || FALLBACK_DATA.config;

    // Merge admin contact into CONFIG runtime
    if (state.appConfig.admin_email) CONFIG.admin_email = state.appConfig.admin_email;
    if (state.appConfig.admin_phone) CONFIG.admin_phone = state.appConfig.admin_phone;

    // Update header contact links
    const emailLink = el('header-email-link');
    const phoneLink = el('header-phone-link');
    if (emailLink) emailLink.href    = 'mailto:' + CONFIG.admin_email;
    if (phoneLink) phoneLink.href    = 'tel:' + CONFIG.admin_phone.replace(/\D/g, '');
    if (emailLink) emailLink.textContent = CONFIG.admin_email;
    if (phoneLink) phoneLink.textContent = CONFIG.admin_phone;

    // Intro text
    const introEl = el('proposal-intro');
    if (introEl && state.appConfig.intro_text) {
      introEl.textContent = state.appConfig.intro_text;
    }

    renderServiceToggles();
  }

  /* ----------------------------------------------------------
     RENDER — Service toggle buttons
  ---------------------------------------------------------- */
  function renderServiceToggles() {
    const container = el('service-selector');
    if (!container) return;
    container.innerHTML = '';

    state.services.forEach(svc => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'service-toggle';
      btn.dataset.svcId = svc.id;
      btn.innerHTML = `
        <span class="svc-icon" style="background:${escapeHtml(svc.iconBg)};color:${escapeHtml(svc.iconColor)};">
          ${escapeHtml(svc.emoji)}
        </span>
        ${escapeHtml(svc.name)}
      `;
      btn.addEventListener('click', () => toggleService(svc.id));
      container.appendChild(btn);
    });
  }

  /* ----------------------------------------------------------
     RENDER — Service section (columns + shared add-ons)
     Each service section is rendered once and toggled via CSS.
  ---------------------------------------------------------- */
  function renderAllServiceSections() {
    const container = el('service-sections');
    if (!container) return;
    container.innerHTML = '';

    state.services.forEach(svc => {
      const section = document.createElement('div');
      section.className = 'service-section';
      section.id = 'section-' + svc.id;
      section.style.display = 'none';

      section.innerHTML = `
        <div class="service-section-header">
          <div class="service-section-icon" style="background:${escapeHtml(svc.iconBg)};color:${escapeHtml(svc.iconColor)};">
            ${escapeHtml(svc.emoji)}
          </div>
          <div>
            <div class="service-section-title">${escapeHtml(svc.name)}</div>
            <div class="service-section-subtitle">${getPricingSubtitle(svc)}</div>
          </div>
        </div>

        <div class="packages-grid" id="grid-${svc.id}">
          ${svc.packages.map(pkg => renderPackageCard(svc, pkg)).join('')}
        </div>

        ${renderSharedAddons(svc)}
      `;

      container.appendChild(section);
      attachPackageCardListeners(svc);
      attachSharedAddonListeners(svc);
    });
  }

  function getPricingSubtitle(svc) {
    const hasMonthly = svc.packages.some(p => p.priceType === 'monthly');
    return hasMonthly
      ? 'Monthly subscription · website build included'
      : 'One-time project fee · no recurring costs';
  }

  /* ---------- Package card HTML ---------- */
  function renderPackageCard(svc, pkg) {
    const isMonthly = pkg.priceType === 'monthly';
    const priceStr  = formatMoney(pkg.price) + (isMonthly ? '<span class="pkg-price-period">/mo</span>' : '');
    const setupStr  = (isMonthly && pkg.setupFee === 0)
      ? '<div class="pkg-setup-fee">$0 setup · website build included</div>'
      : '';

    const popularBadge = pkg.featured
      ? '<div class="most-popular-badge">&#x2605; Most Popular</div>'
      : '';

    const videoBtn = pkg.video_url
      ? `<button class="pkg-video-btn" data-pkg-id="${escapeHtml(pkg.id)}" data-video-url="${escapeHtml(pkg.video_url)}">
           <span class="play-icon">&#x25B6;</span> Watch overview
         </button>`
      : '';

    const deliverablesHtml = pkg.deliverables
      .map(d => `<li class="deliverable-item">${escapeHtml(d)}</li>`)
      .join('');

    const columnAddonsHtml = pkg.columnAddons && pkg.columnAddons.length
      ? `<div class="card-addons-divider"><span>Add-ons</span></div>
         <div class="card-addon-list">
           ${pkg.columnAddons.map(a => renderColumnAddon(a)).join('')}
         </div>`
      : '';

    const classes = ['package-card', pkg.featured ? 'featured' : ''].filter(Boolean).join(' ');

    return `
      <div class="${classes}" id="card-${pkg.id}" data-pkg-id="${pkg.id}" data-svc-id="${svc.id}">
        <div class="pkg-tier-badge">${escapeHtml(pkg.tier)}</div>
        ${popularBadge}
        <div class="pkg-name">${escapeHtml(pkg.name)}</div>
        <div class="pkg-price-wrap">
          <div class="pkg-price">${priceStr}</div>
        </div>
        ${setupStr}
        <div class="pkg-tagline">${escapeHtml(pkg.tagline)}</div>
        ${videoBtn}
        <ul class="deliverables-list">${deliverablesHtml}</ul>
        ${columnAddonsHtml}
        <div class="pkg-total-block" id="total-${pkg.id}">
          <div class="pkg-total-label">Your total</div>
          <div class="pkg-total-value" id="total-val-${pkg.id}">${priceStr}</div>
          <div class="pkg-total-breakdown" id="total-break-${pkg.id}"></div>
        </div>
        <button class="select-pkg-btn" id="selbtn-${pkg.id}" data-pkg-id="${pkg.id}" data-svc-id="${svc.id}">
          Select ${escapeHtml(pkg.name)}
        </button>
      </div>
    `;
  }

  function renderColumnAddon(addon) {
    const priceLabel = formatMoney(addon.price) + (addon.priceType === 'monthly' ? '/mo' : ' one-time');
    return `
      <label class="card-addon-item">
        <input type="checkbox" class="column-addon-cb" data-addon-id="${escapeHtml(addon.id)}" data-pkg-id="${addon.id.split('-a')[0]}" />
        <div class="card-addon-label">
          <div class="card-addon-name">${escapeHtml(addon.name)}</div>
          <div class="card-addon-price">+${priceLabel}</div>
        </div>
      </label>
    `;
  }

  /* ---------- Shared add-ons panel HTML ---------- */
  function renderSharedAddons(svc) {
    if (!svc.sharedAddons || !svc.sharedAddons.length) return '';

    const cardsHtml = svc.sharedAddons.map(a => {
      const priceLabel = formatMoney(a.price) + (a.priceType === 'monthly' ? '/mo' : ' one-time');
      return `
        <div class="shared-addon-card" id="sacard-${a.id}" data-addon-id="${a.id}" data-svc-id="${svc.id}">
          <input type="checkbox" class="shared-addon-cb" data-addon-id="${escapeHtml(a.id)}" data-svc-id="${svc.id}" />
          <div class="shared-addon-info">
            <div class="shared-addon-name">${escapeHtml(a.name)}</div>
            <div class="shared-addon-desc">${escapeHtml(a.description)}</div>
            <div class="shared-addon-price">+${escapeHtml(priceLabel)}</div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="shared-addons-section" id="sharedaddons-${svc.id}">
        <div class="shared-addons-header" data-svc-id="${svc.id}">
          <span class="shared-addons-title">Optional add-ons for ${escapeHtml(svc.name)}</span>
          <span class="shared-addons-toggle">&#x25BE;</span>
        </div>
        <div class="shared-addons-body">
          <p class="no-package-note" id="no-pkg-note-${svc.id}" style="display:none;">
            Select a package above to add these to your total.
          </p>
          <div class="shared-addons-grid" id="shared-grid-${svc.id}">
            ${cardsHtml}
          </div>
        </div>
      </div>
    `;
  }

  /* ----------------------------------------------------------
     EVENT LISTENERS — Package cards & add-ons
  ---------------------------------------------------------- */
  function attachPackageCardListeners(svc) {
    const section = el('section-' + svc.id);
    if (!section) return;

    // Select-package buttons
    section.querySelectorAll('.select-pkg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const pkgId = btn.dataset.pkgId;
        const svcId = btn.dataset.svcId;
        selectPackage(svcId, pkgId);
      });
    });

    // Column add-on checkboxes
    section.querySelectorAll('.column-addon-cb').forEach(cb => {
      cb.addEventListener('change', () => {
        const addonId = cb.dataset.addonId;
        if (cb.checked) {
          state.checkedColumnAddons[addonId] = true;
        } else {
          delete state.checkedColumnAddons[addonId];
        }
        recalcAllTotals();
        updateBottomBar();
      });
    });

    // Video play buttons
    section.querySelectorAll('.pkg-video-btn').forEach(btn => {
      btn.addEventListener('click', () => openVideoLightbox(btn.dataset.videoUrl));
    });
  }

  function attachSharedAddonListeners(svc) {
    const section = el('section-' + svc.id);
    if (!section) return;

    // Toggle panel open/close
    const header = section.querySelector('.shared-addons-header');
    if (header) {
      header.addEventListener('click', () => {
        const panel = el('sharedaddons-' + svc.id);
        if (panel) panel.classList.toggle('open');
      });
    }

    // Shared add-on checkboxes & card clicks
    section.querySelectorAll('.shared-addon-cb').forEach(cb => {
      cb.addEventListener('change', () => handleSharedAddonChange(cb));
    });

    section.querySelectorAll('.shared-addon-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.tagName === 'INPUT') return; // checkbox handles itself
        const cb = card.querySelector('input[type="checkbox"]');
        if (cb) {
          cb.checked = !cb.checked;
          handleSharedAddonChange(cb);
        }
      });
    });
  }

  function handleSharedAddonChange(cb) {
    const addonId = cb.dataset.addonId;
    const svcId   = cb.dataset.svcId;

    if (cb.checked) {
      state.checkedSharedAddons[addonId] = true;
    } else {
      delete state.checkedSharedAddons[addonId];
    }

    // Toggle card checked class
    const card = el('sacard-' + addonId);
    if (card) card.classList.toggle('checked', cb.checked);

    recalcAllTotals();
    updateBottomBar();

    // Show "select a package" note if none selected for this service
    const noNote = el('no-pkg-note-' + svcId);
    if (noNote) {
      noNote.style.display = state.selectedPackages[svcId] ? 'none' : '';
    }
  }

  /* ----------------------------------------------------------
     SELECT PACKAGE
  ---------------------------------------------------------- */
  function selectPackage(svcId, pkgId) {
    const wasSelected = state.selectedPackages[svcId] === pkgId;

    // Toggle off if re-clicking the same package
    if (wasSelected) {
      state.selectedPackages[svcId] = null;
    } else {
      state.selectedPackages[svcId] = pkgId;
    }

    // Update card visual states for this service
    const svc = state.services.find(s => s.id === svcId);
    if (!svc) return;

    svc.packages.forEach(pkg => {
      const card = el('card-' + pkg.id);
      const btn  = el('selbtn-' + pkg.id);
      if (!card || !btn) return;

      const isNowSelected = state.selectedPackages[svcId] === pkg.id;
      card.classList.toggle('selected', isNowSelected);
      btn.textContent = isNowSelected ? '✓ Selected' : 'Select ' + pkg.name;
    });

    recalcAllTotals();
    updateBottomBar();

    // Update shared add-on "no package" notes
    const noNote = el('no-pkg-note-' + svcId);
    if (noNote) {
      noNote.style.display = state.selectedPackages[svcId] ? 'none' : '';
    }
  }

  /* ----------------------------------------------------------
     PRICING ENGINE
  ---------------------------------------------------------- */
  function getPackageById(pkgId) {
    for (const svc of state.services) {
      const pkg = svc.packages.find(p => p.id === pkgId);
      if (pkg) return { svc, pkg };
    }
    return null;
  }

  function getAddonById(addonId) {
    for (const svc of state.services) {
      // Column addons
      for (const pkg of svc.packages) {
        if (pkg.columnAddons) {
          const a = pkg.columnAddons.find(a => a.id === addonId);
          if (a) return a;
        }
      }
      // Shared addons
      if (svc.sharedAddons) {
        const a = svc.sharedAddons.find(a => a.id === addonId);
        if (a) return a;
      }
    }
    return null;
  }

  /**
   * Calculate running total for a specific package card:
   *   base price
   *   + checked column add-ons belonging to this package
   *   + checked shared add-ons for this service (only if this pkg is selected)
   */
  function calcPackageTotal(svcId, pkgId) {
    const found = getPackageById(pkgId);
    if (!found) return { monthly: 0, onetime: 0 };

    const { svc, pkg } = found;
    let monthly = 0;
    let onetime  = 0;

    if (pkg.priceType === 'monthly') monthly += pkg.price;
    else                             onetime  += pkg.price;

    // Column add-ons for this package
    if (pkg.columnAddons) {
      pkg.columnAddons.forEach(a => {
        if (state.checkedColumnAddons[a.id]) {
          if (a.priceType === 'monthly') monthly += a.price;
          else                           onetime  += a.price;
        }
      });
    }

    // Shared add-ons only count when this pkg is selected for its service
    if (state.selectedPackages[svcId] === pkgId && svc.sharedAddons) {
      svc.sharedAddons.forEach(a => {
        if (state.checkedSharedAddons[a.id]) {
          if (a.priceType === 'monthly') monthly += a.price;
          else                           onetime  += a.price;
        }
      });
    }

    return { monthly, onetime };
  }

  function recalcAllTotals() {
    state.services.forEach(svc => {
      svc.packages.forEach(pkg => {
        const totals    = calcPackageTotal(svc.id, pkg.id);
        const totalVal  = el('total-val-' + pkg.id);
        const totalBreak = el('total-break-' + pkg.id);
        if (!totalVal) return;

        const isMonthly = pkg.priceType === 'monthly';

        if (isMonthly) {
          const mo = formatMoney(totals.monthly) + '/mo';
          const ot = totals.onetime > 0 ? ' + ' + formatMoney(totals.onetime) + ' one-time' : '';
          totalVal.innerHTML = mo;
          if (totalBreak) totalBreak.textContent = ot ? 'Plus ' + formatMoney(totals.onetime) + ' one-time add-ons' : '';
        } else {
          totalVal.innerHTML = formatMoney(totals.onetime);
          if (totalBreak) totalBreak.textContent = '';
        }
      });
    });
  }

  /* ----------------------------------------------------------
     BOTTOM BAR
  ---------------------------------------------------------- */
  function updateBottomBar() {
    const bar      = el('bottom-bar');
    const totalsEl = el('bottom-totals');
    const actionsEl = el('bottom-actions');
    if (!bar || !totalsEl) return;

    // Sum across all selected packages
    let totalMonthly = 0;
    let totalOnetime = 0;
    let hasSelection = false;

    state.services.forEach(svc => {
      const pkgId = state.selectedPackages[svc.id];
      if (!pkgId) return;
      hasSelection = true;

      const t = calcPackageTotal(svc.id, pkgId);
      totalMonthly += t.monthly;
      totalOnetime  += t.onetime;
    });

    if (!hasSelection) {
      bar.classList.add('hidden');
      return;
    }

    bar.classList.remove('hidden');
    if (actionsEl) actionsEl.style.display = 'flex';

    // Build bucket HTML
    const buckets = [];

    if (totalMonthly > 0) {
      buckets.push(`
        <div class="bottom-bucket">
          <div class="bottom-bucket-label">Monthly subscription</div>
          <div class="bottom-bucket-value">${formatMoney(totalMonthly)}<span class="bottom-bucket-period">/mo</span></div>
        </div>
      `);
    }

    if (totalMonthly > 0 && totalOnetime > 0) {
      buckets.push('<div class="bucket-divider"></div>');
    }

    if (totalOnetime > 0) {
      buckets.push(`
        <div class="bottom-bucket">
          <div class="bottom-bucket-label">One-time fees</div>
          <div class="bottom-bucket-value">${formatMoney(totalOnetime)}</div>
        </div>
      `);
    }

    const contactHtml = `
      <div class="bottom-contact">
        Questions?
        <a href="mailto:${escapeHtml(CONFIG.admin_email)}">${escapeHtml(CONFIG.admin_email)}</a>
        &nbsp;·&nbsp;
        <a href="tel:${escapeHtml(CONFIG.admin_phone.replace(/\D/g,''))}">${escapeHtml(CONFIG.admin_phone)}</a>
      </div>
    `;

    totalsEl.innerHTML = buckets.join('') + contactHtml;
  }

  /* ----------------------------------------------------------
     SERVICE TOGGLE
  ---------------------------------------------------------- */
  function toggleService(svcId) {
    const sectionEl = el('section-' + svcId);
    const toggleBtn = qs(`[data-svc-id="${svcId}"].service-toggle`);

    if (state.activeServices.has(svcId)) {
      state.activeServices.delete(svcId);
      if (sectionEl) sectionEl.style.display = 'none';
      if (toggleBtn) {
        toggleBtn.classList.remove('active');
        toggleBtn.classList.remove('checked-indicator');
      }
    } else {
      state.activeServices.add(svcId);
      if (sectionEl) {
        sectionEl.style.display = 'block';
        // Re-trigger animation
        sectionEl.style.animation = 'none';
        void sectionEl.offsetWidth;
        sectionEl.style.animation = '';
      }
      if (toggleBtn) {
        toggleBtn.classList.add('active');
        toggleBtn.classList.add('checked-indicator');
      }
    }
  }

  /* ----------------------------------------------------------
     INTAKE FORM
  ---------------------------------------------------------- */
  function setupIntakeForm() {
    const form   = el('intake-form');
    const btn    = el('intake-submit-btn');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateIntakeForm()) return;

      btn.disabled = true;
      btn.textContent = 'Loading…';

      const leadData = {
        company:       el('f-company').value.trim(),
        website:       el('f-website').value.trim(),
        contact_name:  el('f-name').value.trim(),
        contact_email: el('f-email').value.trim(),
        contact_phone: el('f-phone').value.trim(),
        address:       el('f-address').value.trim(),
        source:        el('f-source').value,
        submitted_at:  new Date().toISOString(),
      };

      Object.assign(state.lead, leadData);

      // Fire both integrations simultaneously; neither blocks reveal
      const results = await Promise.allSettled([
        submitToGoogleSheet(leadData),
        sendAdminNotification(leadData),
        submitLeadToApi(leadData),
        createClickUpTask(leadData), // placeholder
      ]);

      const anyFailed = results.some(r => r.status === 'rejected');
      if (anyFailed) {
        const banner = el('intake-error-banner');
        if (banner) banner.classList.add('visible');
      }

      revealProposal(leadData);
    });
  }

  function validateIntakeForm() {
    let valid = true;

    function check(inputId, errId, testFn) {
      const input = el(inputId);
      const err   = el(errId);
      if (!input || !err) return;
      const ok = testFn(input.value.trim());
      input.classList.toggle('error', !ok);
      err.classList.toggle('visible', !ok);
      if (!ok) valid = false;
    }

    check('f-company', 'err-company', v => v.length > 0);
    check('f-name',    'err-name',    v => v.length > 0);
    check('f-email',   'err-email',   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
    check('f-phone',   'err-phone',   v => v.length > 0);
    check('f-source',  'err-source',  v => v.length > 0);

    return valid;
  }

  /* ----------------------------------------------------------
     INTAKE INTEGRATIONS
  ---------------------------------------------------------- */
  async function submitToGoogleSheet(data) {
    if (!CONFIG.google_script_url || CONFIG.google_script_url.startsWith('YOUR_')) {
      return; // Not configured
    }
    const res = await fetch(CONFIG.google_script_url, {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('Google Sheet error');
  }

  async function sendAdminNotification(data) {
    if (!CONFIG.emailjs_public_key || CONFIG.emailjs_public_key.startsWith('YOUR_')) {
      return; // Not configured
    }
    await emailjs.send(
      CONFIG.emailjs_service_id,
      CONFIG.emailjs_admin_notify_template_id,
      {
        to_email:     CONFIG.admin_email,
        company:      data.company,
        contact_name: data.contact_name,
        contact_email:data.contact_email,
        contact_phone:data.contact_phone,
        source:       data.source,
        website:      data.website || 'N/A',
        address:      data.address || 'N/A',
        submitted_at: data.submitted_at,
      }
    );
  }

  async function submitLeadToApi(data) {
    if (!CONFIG.api_base_url || CONFIG.api_base_url.startsWith('YOUR_')) return;
    const res = await fetch(CONFIG.api_base_url + '/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('API lead error');
  }

  /**
   * ClickUp integration placeholder.
   * Wire up CONFIG.clickup_api_token and CONFIG.clickup_list_id to activate.
   */
  async function createClickUpTask(leadData) {
    if (!CONFIG.clickup_api_token || CONFIG.clickup_api_token.startsWith('YOUR_')) return;
    if (!CONFIG.clickup_list_id   || CONFIG.clickup_list_id.startsWith('YOUR_'))   return;

    await fetch(`https://api.clickup.com/api/v2/list/${CONFIG.clickup_list_id}/task`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': CONFIG.clickup_api_token,
      },
      body: JSON.stringify({
        name: `New Lead: ${leadData.company}`,
        description: [
          `Company: ${leadData.company}`,
          `Contact: ${leadData.contact_name}`,
          `Email: ${leadData.contact_email}`,
          `Phone: ${leadData.contact_phone}`,
          `Source: ${leadData.source}`,
          `Website: ${leadData.website || 'N/A'}`,
          `Address: ${leadData.address || 'N/A'}`,
          `Submitted: ${leadData.submitted_at}`,
        ].join('\n'),
        status: 'Open',
      }),
    });
  }

  /* ----------------------------------------------------------
     REVEAL PROPOSAL
  ---------------------------------------------------------- */
  function revealProposal(lead) {
    // Update proposal header
    const clientNameEl = el('proposal-client-name');
    const dateEl       = el('proposal-date');
    if (clientNameEl) clientNameEl.textContent = lead.company || 'Your Company';
    if (dateEl)       dateEl.textContent = today();

    // Fade out intake, fade in proposal
    const overlay  = el('intake-overlay');
    const proposal = el('proposal-wrap');

    if (overlay) overlay.classList.add('fade-out');

    setTimeout(() => {
      if (overlay) overlay.style.display = 'none';

      if (proposal) {
        proposal.style.display = 'block';
        proposal.classList.add('visible');
        void proposal.offsetWidth; // reflow
        proposal.classList.add('fade-in');
      }
    }, 500);
  }

  /* ----------------------------------------------------------
     EMAIL MODAL
  ---------------------------------------------------------- */
  function setupEmailModal() {
    // Open modal
    const btnEmail = el('btn-email');
    if (btnEmail) btnEmail.addEventListener('click', openEmailModal);

    // Close modal
    const closeBtn  = el('modal-close');
    const doneBtn   = el('modal-done-btn');
    const modalEl   = el('email-modal');

    if (closeBtn) closeBtn.addEventListener('click', closeEmailModal);
    if (doneBtn)  doneBtn.addEventListener('click',  closeEmailModal);
    if (modalEl)  modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeEmailModal();
    });

    // Send
    const sendBtn = el('modal-send-btn');
    if (sendBtn) sendBtn.addEventListener('click', handleEmailSend);
  }

  function openEmailModal() {
    const modal = el('email-modal');
    const summary = el('modal-summary');
    const subtitleEl = el('modal-subtitle');
    const adminNote  = el('modal-admin-note');

    // Reset to form view
    const formView   = el('modal-form-view');
    const successView = el('modal-success');
    if (formView)    formView.style.display = '';
    if (successView) successView.classList.remove('visible');

    // Populate summary
    if (summary) summary.innerHTML = buildSummaryHtml();

    // Pre-fill client email
    const emailInput = el('modal-email-input');
    if (emailInput && state.lead.contact_email) {
      emailInput.value = state.lead.contact_email;
    }

    if (adminNote) {
      adminNote.textContent = `A copy will also be sent to the RedCube team so we can follow up personally.`;
    }

    if (modal) modal.classList.add('visible');
  }

  function closeEmailModal() {
    const modal = el('email-modal');
    if (modal) modal.classList.remove('visible');
  }

  function buildSummaryHtml() {
    let html = '';
    let totalMonthly = 0;
    let totalOnetime  = 0;

    state.services.forEach(svc => {
      const pkgId = state.selectedPackages[svc.id];
      if (!pkgId) return;

      const found = getPackageById(pkgId);
      if (!found) return;
      const { pkg } = found;

      html += `<div class="modal-summary-section-header">${escapeHtml(svc.name)}</div>`;
      html += `<div class="modal-summary-row">
        <span class="modal-summary-label">${escapeHtml(pkg.tier)} — ${escapeHtml(pkg.name)}</span>
        <span class="modal-summary-value">${formatMoney(pkg.price)}${pkg.priceType === 'monthly' ? '/mo' : ''}</span>
      </div>`;

      if (pkg.priceType === 'monthly') totalMonthly += pkg.price;
      else                             totalOnetime  += pkg.price;

      // Column add-ons
      if (pkg.columnAddons) {
        pkg.columnAddons.forEach(a => {
          if (state.checkedColumnAddons[a.id]) {
            html += `<div class="modal-summary-row">
              <span class="modal-summary-label">+ ${escapeHtml(a.name)}</span>
              <span class="modal-summary-value">+${formatMoney(a.price)}${a.priceType === 'monthly' ? '/mo' : ''}</span>
            </div>`;
            if (a.priceType === 'monthly') totalMonthly += a.price;
            else                           totalOnetime  += a.price;
          }
        });
      }

      // Shared add-ons
      if (found.svc.sharedAddons) {
        found.svc.sharedAddons.forEach(a => {
          if (state.checkedSharedAddons[a.id]) {
            html += `<div class="modal-summary-row">
              <span class="modal-summary-label">+ ${escapeHtml(a.name)}</span>
              <span class="modal-summary-value">+${formatMoney(a.price)}${a.priceType === 'monthly' ? '/mo' : ''}</span>
            </div>`;
            if (a.priceType === 'monthly') totalMonthly += a.price;
            else                           totalOnetime  += a.price;
          }
        });
      }
    });

    if (html === '') {
      return '<div style="color:#666;font-style:italic;">No packages selected yet.</div>';
    }

    if (totalMonthly > 0) {
      html += `<div class="modal-summary-row total-row">
        <span class="modal-summary-label">Monthly subscription</span>
        <span class="modal-summary-value">${formatMoney(totalMonthly)}/mo</span>
      </div>`;
    }
    if (totalOnetime > 0) {
      html += `<div class="modal-summary-row total-row">
        <span class="modal-summary-label">One-time fees</span>
        <span class="modal-summary-value">${formatMoney(totalOnetime)}</span>
      </div>`;
    }

    return html;
  }

  async function handleEmailSend() {
    const emailInput = el('modal-email-input');
    const sendBtn    = el('modal-send-btn');
    if (!emailInput || !sendBtn) return;

    const clientEmail = emailInput.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
      emailInput.classList.add('error');
      return;
    }
    emailInput.classList.remove('error');

    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending…';

    const summaryText = buildSelectionsSummaryText();

    try {
      if (CONFIG.emailjs_public_key && !CONFIG.emailjs_public_key.startsWith('YOUR_')) {
        // Send to client
        await emailjs.send(
          CONFIG.emailjs_service_id,
          CONFIG.emailjs_template_id,
          {
            to_email:     clientEmail,
            client_name:  state.lead.contact_name || clientEmail,
            company:      state.lead.company || '',
            summary:      summaryText,
            submitted_at: new Date().toLocaleString(),
          }
        );

        // Send copy to admin
        await emailjs.send(
          CONFIG.emailjs_service_id,
          CONFIG.emailjs_template_id,
          {
            to_email:     CONFIG.admin_email,
            client_name:  state.lead.contact_name || clientEmail,
            company:      state.lead.company || '',
            summary:      summaryText,
            submitted_at: new Date().toLocaleString(),
          }
        );
      }

      // Save selections to API
      await saveSelectionsToApi(clientEmail, summaryText);

      // Show success
      const formView    = el('modal-form-view');
      const successView = el('modal-success');
      if (formView)    formView.style.display = 'none';
      if (successView) successView.classList.add('visible');

    } catch (_err) {
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send selections';
      emailInput.style.borderColor = '#E8172B';
    }
  }

  function buildSelectionsSummaryText() {
    const lines = [];
    lines.push(`Proposal for: ${state.lead.company || 'N/A'}`);
    lines.push(`Contact: ${state.lead.contact_name || 'N/A'} (${state.lead.contact_email || 'N/A'})`);
    lines.push('');

    state.services.forEach(svc => {
      const pkgId = state.selectedPackages[svc.id];
      if (!pkgId) return;
      const found = getPackageById(pkgId);
      if (!found) return;
      const { pkg } = found;

      lines.push(`[${svc.name}] ${pkg.tier} — ${pkg.name} @ ${formatMoney(pkg.price)}${pkg.priceType === 'monthly' ? '/mo' : ''}`);

      if (pkg.columnAddons) {
        pkg.columnAddons.forEach(a => {
          if (state.checkedColumnAddons[a.id]) {
            lines.push(`  + ${a.name}: +${formatMoney(a.price)}${a.priceType === 'monthly' ? '/mo' : ''}`);
          }
        });
      }
      if (found.svc.sharedAddons) {
        found.svc.sharedAddons.forEach(a => {
          if (state.checkedSharedAddons[a.id]) {
            lines.push(`  + ${a.name}: +${formatMoney(a.price)}${a.priceType === 'monthly' ? '/mo' : ''}`);
          }
        });
      }
    });

    return lines.join('\n');
  }

  async function saveSelectionsToApi(clientEmail, summaryText) {
    if (!CONFIG.api_base_url || CONFIG.api_base_url.startsWith('YOUR_')) return;
    await fetch(CONFIG.api_base_url + '/selections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lead: state.lead,
        client_email: clientEmail,
        selected_packages: state.selectedPackages,
        checked_column_addons: Object.keys(state.checkedColumnAddons),
        checked_shared_addons: Object.keys(state.checkedSharedAddons),
        summary: summaryText,
        submitted_at: new Date().toISOString(),
      }),
    });
  }

  /* ----------------------------------------------------------
     PDF SAVE
  ---------------------------------------------------------- */
  function setupPdfButton() {
    const btn = el('btn-pdf');
    if (btn) btn.addEventListener('click', () => window.print());
  }

  /* ----------------------------------------------------------
     VIDEO LIGHTBOX
  ---------------------------------------------------------- */
  function setupVideoLightbox() {
    const closeBtn = el('lightbox-close');
    const lightbox = el('video-lightbox');

    if (closeBtn) closeBtn.addEventListener('click', closeVideoLightbox);
    if (lightbox) lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeVideoLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeVideoLightbox();
    });
  }

  function openVideoLightbox(rawUrl) {
    if (!rawUrl) return;
    const embedUrl = toEmbedUrl(rawUrl);
    const iframe   = el('lightbox-iframe');
    const lightbox = el('video-lightbox');
    if (!iframe || !lightbox) return;
    iframe.src = embedUrl;
    lightbox.classList.add('visible');
  }

  function closeVideoLightbox() {
    const iframe   = el('lightbox-iframe');
    const lightbox = el('video-lightbox');
    if (iframe)   iframe.src = '';
    if (lightbox) lightbox.classList.remove('visible');
  }

  function toEmbedUrl(url) {
    // YouTube
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`;
    // Vimeo
    const vmMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vmMatch) return `https://player.vimeo.com/video/${vmMatch[1]}?autoplay=1`;
    return url;
  }

  /* ----------------------------------------------------------
     EMAILJS INIT
  ---------------------------------------------------------- */
  function initEmailJs() {
    if (typeof emailjs === 'undefined') return;
    if (CONFIG.emailjs_public_key && !CONFIG.emailjs_public_key.startsWith('YOUR_')) {
      emailjs.init({ publicKey: CONFIG.emailjs_public_key });
    }
  }

  /* ----------------------------------------------------------
     BOOT
  ---------------------------------------------------------- */
  async function boot() {
    initEmailJs();

    // Load data first, then render
    await loadData();
    renderAllServiceSections();

    // Set date
    const dateEl = el('proposal-date');
    if (dateEl) dateEl.textContent = today();

    // Wire up static UI
    setupIntakeForm();
    setupEmailModal();
    setupPdfButton();
    setupVideoLightbox();

    // Initialize totals (all zero until selections made)
    recalcAllTotals();
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
