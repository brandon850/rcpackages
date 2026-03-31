/* ============================================================
   RedCube Creative — Admin Dashboard  (admin.js)
   Depends on: CONFIG (config.js)
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     AUTH
     Simple password gate — hashed in localStorage.
     For production: replace with a real JWT/backend auth flow.
  ---------------------------------------------------------- */
  const ADMIN_STORAGE_KEY  = 'rc_admin_auth';
  const DEFAULT_PASSWORD   = 'redcube2024';   // change via Settings tab

  function hashSimple(str) {
    // Very lightweight hash for client-side gate (NOT cryptographically secure).
    // For production: use bcrypt on the server.
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    }
    return String(h >>> 0);
  }

  function getStoredHash() {
    return localStorage.getItem(ADMIN_STORAGE_KEY + '_hash') || hashSimple(DEFAULT_PASSWORD);
  }

  function isLoggedIn() {
    return sessionStorage.getItem(ADMIN_STORAGE_KEY) === '1';
  }

  function login(password) {
    if (hashSimple(password) === getStoredHash()) {
      sessionStorage.setItem(ADMIN_STORAGE_KEY, '1');
      return true;
    }
    return false;
  }

  function logout() {
    sessionStorage.removeItem(ADMIN_STORAGE_KEY);
    location.reload();
  }

  /* ----------------------------------------------------------
     STATE
  ---------------------------------------------------------- */
  // Deep clone of the editable data. Saved back to API on "Save".
  let data = {
    services: [],
    config: {},
  };

  let activeServiceId = null;
  let leads = [];
  let filteredLeads = [];

  /* ----------------------------------------------------------
     HELPERS
  ---------------------------------------------------------- */
  function el(id) { return document.getElementById(id); }
  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsAll(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message, type = 'success') {
    const container = el('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${type === 'success' ? '✓' : '✕'}</span>
      <span class="toast-msg">${escapeHtml(message)}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

  function formatMoney(n) {
    return '$' + Number(n || 0).toLocaleString('en-US');
  }

  /* ----------------------------------------------------------
     API CALLS
  ---------------------------------------------------------- */
  function authHeader() {
    const token = localStorage.getItem('rc_admin_jwt');
    return token ? { 'Authorization': 'Bearer ' + token } : {};
  }

  async function apiGet(path) {
    const res = await fetch(CONFIG.api_base_url + path, {
      headers: { ...authHeader(), 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) throw new Error('GET ' + path + ' failed: ' + res.status);
    return res.json();
  }

  async function apiPost(path, body) {
    const res = await fetch(CONFIG.api_base_url + path, {
      method: 'POST',
      headers: { ...authHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error('POST ' + path + ' failed: ' + res.status);
    return res.json();
  }

  async function apiPut(path, body) {
    const res = await fetch(CONFIG.api_base_url + path, {
      method: 'PUT',
      headers: { ...authHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error('PUT ' + path + ' failed: ' + res.status);
    return res.json();
  }

  /* ----------------------------------------------------------
     LOAD DATA FROM API (or use embedded fallback)
  ---------------------------------------------------------- */
  async function loadData() {
    try {
      const [pkgData, cfgData] = await Promise.all([
        apiGet('/packages'),
        apiGet('/config'),
      ]);
      data.services = pkgData.services || [];
      data.config   = cfgData || {};
    } catch (_err) {
      // Offline / not configured — use embedded fallback so UI is still editable
      data = JSON.parse(JSON.stringify(FALLBACK_DATA));
    }
    renderAll();
  }

  async function loadLeads() {
    try {
      const res = await apiGet('/leads');
      leads = res.leads || [];
    } catch (_err) {
      leads = JSON.parse(JSON.stringify(SAMPLE_LEADS));
    }
    filteredLeads = [...leads];
    renderLeadsTable();
  }

  /* ----------------------------------------------------------
     FALLBACK / SAMPLE DATA (used when API not connected)
  ---------------------------------------------------------- */
  const FALLBACK_DATA = {
    services: [
      {
        id: 'web', name: 'Web Design', emoji: '🌐', iconBg: '#1a2535', iconColor: '#6aabea',
        packages: [
          {
            id: 'web-a', tier: 'Option A', name: 'Standard Website', price: 295, priceType: 'monthly',
            setupFee: 0, featured: false, tagline: 'Everything you need to get online and growing.',
            video_url: '',
            deliverables: ['Full website rebuild (up to 12 pages)', 'Mobile-first responsive design', 'Core SEO foundation + Analytics', 'Managed hosting, SSL, CDN', 'Security monitoring + backups', '1 content update/month'],
            columnAddons: [{ id: 'web-a-a1', name: 'Extra update/month', price: 100, priceType: 'monthly' }],
          },
          {
            id: 'web-b', tier: 'Option B', name: 'Premium w/ Local SEO', price: 795, priceType: 'monthly',
            setupFee: 0, featured: false, tagline: 'Dominate local search results in your city.',
            video_url: '',
            deliverables: ['Everything in Standard Website', 'Local SEO strategy + city pages', 'Google Business Profile setup', 'Keyword strategy + rank tracking', 'Monthly SEO report', 'Unlimited content updates'],
            columnAddons: [{ id: 'web-b-a1', name: 'Blog content (2 posts/mo)', price: 200, priceType: 'monthly' }],
          },
          {
            id: 'web-c', tier: 'Option C', name: 'Premium w/ Regional SEO', price: 1195, priceType: 'monthly',
            setupFee: 0, featured: true, tagline: 'Multi-city reach with a full content engine.',
            video_url: '',
            deliverables: ['Everything in Local SEO', 'Multi-city regional targeting', 'Content strategy + 3 blog posts/mo', 'Backlink outreach (10 links/mo)', 'Unlimited content updates'],
            columnAddons: [{ id: 'web-c-a1', name: 'Extra blog content (2 posts/mo)', price: 300, priceType: 'monthly' }],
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
        id: 'video', name: 'Video Production', emoji: '🎬', iconBg: '#1e1a30', iconColor: '#9d98e8',
        packages: [
          {
            id: 'vid-good', tier: 'Good', name: 'Essential', price: 2500, priceType: 'onetime',
            setupFee: null, featured: false, tagline: 'A polished brand story.', video_url: '',
            deliverables: ['1 brand video (up to 90 sec)', '2 rounds of revisions', 'Raw footage delivery', '1 social media cut (vertical)'],
            columnAddons: [{ id: 'vid-g-a1', name: 'Extra revision round', price: 250, priceType: 'onetime' }, { id: 'vid-g-a2', name: '2 extra social cuts', price: 300, priceType: 'onetime' }],
          },
          {
            id: 'vid-better', tier: 'Better', name: 'Professional', price: 5500, priceType: 'onetime',
            setupFee: null, featured: false, tagline: 'Multi-video storytelling with motion graphics.', video_url: '',
            deliverables: ['2 brand videos (up to 90 sec ea.)', 'Motion graphics / lower thirds', '3 rounds of revisions', '3 social media cuts', 'Music licensing included'],
            columnAddons: [{ id: 'vid-b-a1', name: 'Behind-the-scenes reel', price: 400, priceType: 'onetime' }, { id: 'vid-b-a2', name: 'Extra social cut', price: 150, priceType: 'onetime' }],
          },
          {
            id: 'vid-best', tier: 'Best', name: 'Premium', price: 9500, priceType: 'onetime',
            setupFee: null, featured: true, tagline: 'The full cinematic treatment.', video_url: '',
            deliverables: ['3 brand videos (up to 90 sec ea.)', 'Full motion graphics package', 'Unlimited revisions (in scope)', '6 social media cuts + 1 filming day'],
            columnAddons: [{ id: 'vid-be-a1', name: 'Additional filming day', price: 800, priceType: 'onetime' }, { id: 'vid-be-a2', name: 'Drone footage', price: 600, priceType: 'onetime' }],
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
        id: 'photo', name: 'Photography', emoji: '📷', iconBg: '#1a2520', iconColor: '#5dca8a',
        packages: [
          {
            id: 'photo-good', tier: 'Good', name: 'Half-Day Session', price: 800, priceType: 'onetime',
            setupFee: null, featured: false, tagline: 'Essential imagery for your brand.', video_url: '',
            deliverables: ['Up to 3 hrs on-site', '40 edited images delivered', 'Online gallery + download', '7-day turnaround'],
            columnAddons: [{ id: 'ph-g-a1', name: 'Rush 48-hr delivery', price: 150, priceType: 'onetime' }, { id: 'ph-g-a2', name: '20 extra edited images', price: 100, priceType: 'onetime' }],
          },
          {
            id: 'photo-better', tier: 'Better', name: 'Full-Day Session', price: 1500, priceType: 'onetime',
            setupFee: null, featured: false, tagline: 'A full day across multiple looks and locations.', video_url: '',
            deliverables: ['Up to 6 hrs on-site', '80 edited images delivered', 'Multiple locations/setups', 'Online gallery + download', '7-day turnaround'],
            columnAddons: [{ id: 'ph-b-a1', name: 'Rush 48-hr delivery', price: 150, priceType: 'onetime' }, { id: 'ph-b-a2', name: '20 extra edited images', price: 100, priceType: 'onetime' }],
          },
          {
            id: 'photo-best', tier: 'Best', name: 'Brand Photography Suite', price: 2800, priceType: 'onetime',
            setupFee: null, featured: true, tagline: 'Two days. 150+ images. Your brand, fully captured.', video_url: '',
            deliverables: ['2-day shoot (up to 10 hrs)', '150+ edited images delivered', 'Headshots + team + product', 'Lifestyle / behind-the-scenes', 'Online gallery + download'],
            columnAddons: [{ id: 'ph-be-a1', name: 'Aerial/drone photos', price: 300, priceType: 'onetime' }, { id: 'ph-be-a2', name: 'Additional team member', price: 200, priceType: 'onetime' }],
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
      intro_text: 'Thank you for the opportunity to put together this proposal. Below you\'ll find tailored service options built around your goals.',
    },
  };

  const SAMPLE_LEADS = [
    { company: 'Apex Roofing', contact_name: 'Mike Torres', contact_email: 'mike@apexroofing.com', contact_phone: '(404) 555-0192', source: 'Google Search', submitted_at: '2026-03-28T14:22:00Z' },
    { company: 'Bloom Wellness Spa', contact_name: 'Sarah Nguyen', contact_email: 'sarah@bloomwellness.com', contact_phone: '(678) 555-0847', source: 'Referral', submitted_at: '2026-03-27T09:10:00Z' },
    { company: 'Metro Kitchen & Bath', contact_name: 'James Patel', contact_email: 'james@metrokb.com', contact_phone: '(770) 555-0341', source: 'Social Media', submitted_at: '2026-03-25T16:45:00Z' },
  ];

  /* ----------------------------------------------------------
     RENDER ALL
  ---------------------------------------------------------- */
  function renderAll() {
    renderServiceGroupTabs();
    if (data.services.length > 0) {
      activeServiceId = activeServiceId || data.services[0].id;
      renderPackagesForService(activeServiceId);
      renderSharedAddonsForService(activeServiceId);
    }
    populateConfigForm();
  }

  /* ----------------------------------------------------------
     SERVICE GROUP TABS
  ---------------------------------------------------------- */
  function renderServiceGroupTabs() {
    const container = el('service-group-tabs');
    if (!container) return;
    container.innerHTML = data.services.map(svc => `
      <button class="service-group-tab ${svc.id === activeServiceId ? 'active' : ''}"
              data-svc-id="${escapeHtml(svc.id)}">
        ${escapeHtml(svc.emoji)} ${escapeHtml(svc.name)}
      </button>
    `).join('');

    container.querySelectorAll('.service-group-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeServiceId = btn.dataset.svcId;
        renderServiceGroupTabs();
        renderPackagesForService(activeServiceId);
        renderSharedAddonsForService(activeServiceId);
      });
    });
  }

  /* ----------------------------------------------------------
     PACKAGES LIST
  ---------------------------------------------------------- */
  function renderPackagesForService(svcId) {
    const svc = data.services.find(s => s.id === svcId);
    const container = el('pkg-admin-list');
    if (!svc || !container) return;

    container.innerHTML = svc.packages.map((pkg, pkgIdx) =>
      renderPackageAdminCard(svc, pkg, pkgIdx)
    ).join('');

    // Attach all listeners
    container.querySelectorAll('.pkg-admin-header').forEach(header => {
      header.addEventListener('click', (e) => {
        if (e.target.closest('button')) return; // don't toggle when clicking action buttons
        const card = header.closest('.pkg-admin-card');
        if (card) card.classList.toggle('open');
      });
    });

    attachPackageFormListeners(svc);
  }

  function renderPackageAdminCard(svc, pkg, pkgIdx) {
    const deliverablesHtml = (pkg.deliverables || []).map((d, i) => `
      <div class="repeater-item">
        <input type="text" value="${escapeHtml(d)}" placeholder="Deliverable…"
               data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="deliverables" data-idx="${i}" />
        <button class="btn-icon btn-remove-row" data-svc-id="${svc.id}" data-pkg-id="${pkg.id}"
                data-field="deliverables" data-idx="${i}" title="Remove">&#x2715;</button>
      </div>
    `).join('');

    const colAddonsHtml = (pkg.columnAddons || []).map((a, i) => `
      <div class="repeater-item">
        <input type="text" value="${escapeHtml(a.name)}" placeholder="Add-on name…"
               data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="colAddonName" data-idx="${i}" />
        <input type="number" value="${a.price}" placeholder="Price"
               class="price-input"
               data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="colAddonPrice" data-idx="${i}" />
        <select class="type-select"
                data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="colAddonType" data-idx="${i}">
          <option value="monthly"  ${a.priceType === 'monthly'  ? 'selected' : ''}>/mo</option>
          <option value="onetime"  ${a.priceType === 'onetime'  ? 'selected' : ''}>one-time</option>
        </select>
        <button class="btn-icon btn-remove-row" data-svc-id="${svc.id}" data-pkg-id="${pkg.id}"
                data-field="columnAddons" data-idx="${i}" title="Remove">&#x2715;</button>
      </div>
    `).join('');

    const priceDisplay = formatMoney(pkg.price) + (pkg.priceType === 'monthly' ? '/mo' : '');

    return `
      <div class="pkg-admin-card" id="pkgcard-${pkg.id}">
        <div class="pkg-admin-header">
          <div class="pkg-admin-header-left">
            <span class="pkg-admin-tier">${escapeHtml(pkg.tier)}</span>
            <span class="pkg-admin-name">${escapeHtml(pkg.name)}</span>
          </div>
          <div class="pkg-admin-actions">
            <span class="pkg-admin-price">${priceDisplay}</span>
            <span class="pkg-admin-chevron">&#x25BE;</span>
          </div>
        </div>

        <div class="pkg-admin-body">
          <div class="admin-form-grid">
            <div class="admin-field">
              <label>Tier label</label>
              <input type="text" value="${escapeHtml(pkg.tier)}"
                     data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="tier" />
            </div>
            <div class="admin-field">
              <label>Package name</label>
              <input type="text" value="${escapeHtml(pkg.name)}"
                     data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="name" />
            </div>
            <div class="admin-field">
              <label>Base price</label>
              <input type="number" value="${pkg.price}"
                     data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="price" />
            </div>
            <div class="admin-field">
              <label>Billing type</label>
              <select data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="priceType">
                <option value="monthly" ${pkg.priceType === 'monthly' ? 'selected' : ''}>Monthly (/mo)</option>
                <option value="onetime" ${pkg.priceType === 'onetime' ? 'selected' : ''}>One-time</option>
              </select>
            </div>
            <div class="admin-field span2">
              <label>Tagline</label>
              <input type="text" value="${escapeHtml(pkg.tagline || '')}"
                     data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="tagline" />
            </div>
            <div class="admin-field span2">
              <label>Video URL <span style="font-size:12px;color:#666;">(optional — YouTube or Vimeo)</span></label>
              <input type="url" value="${escapeHtml(pkg.video_url || '')}"
                     placeholder="https://youtube.com/watch?v=…"
                     data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="video_url" />
              <span class="admin-hint">If filled, a "Watch overview" button appears on the package card.</span>
            </div>
            <div class="admin-field">
              <label>Featured ("Most Popular")</label>
              <select data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="featured">
                <option value="false" ${!pkg.featured ? 'selected' : ''}>No</option>
                <option value="true"  ${pkg.featured  ? 'selected' : ''}>Yes</option>
              </select>
            </div>
            ${pkg.priceType === 'monthly' ? `
            <div class="admin-field">
              <label>Setup fee</label>
              <input type="number" value="${pkg.setupFee || 0}"
                     data-svc-id="${svc.id}" data-pkg-id="${pkg.id}" data-field="setupFee" />
            </div>
            ` : ''}
          </div>

          <!-- Deliverables repeater -->
          <div class="repeater-section">
            <div class="repeater-label">
              Deliverables
              <button class="btn-add-row" data-svc-id="${svc.id}" data-pkg-id="${pkg.id}"
                      data-action="add-deliverable">+ Add deliverable</button>
            </div>
            <div class="repeater-list" id="deliv-${pkg.id}">
              ${deliverablesHtml}
            </div>
          </div>

          <!-- Column add-ons repeater -->
          <div class="repeater-section">
            <div class="repeater-label">
              Column add-ons
              <button class="btn-add-row" data-svc-id="${svc.id}" data-pkg-id="${pkg.id}"
                      data-action="add-col-addon">+ Add column add-on</button>
            </div>
            <div class="repeater-list" id="coladdon-${pkg.id}">
              ${colAddonsHtml}
            </div>
          </div>

          <div class="pkg-save-bar">
            <button class="btn-secondary" data-action="discard" data-pkg-id="${pkg.id}">Discard</button>
            <button class="btn-primary"   data-action="save-pkg" data-svc-id="${svc.id}" data-pkg-id="${pkg.id}">Save package</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ----------------------------------------------------------
     PACKAGE FORM LISTENERS
  ---------------------------------------------------------- */
  function attachPackageFormListeners(svc) {
    const container = el('pkg-admin-list');
    if (!container) return;

    // Live field sync → data model
    container.querySelectorAll('[data-field]').forEach(input => {
      input.addEventListener('input', () => syncFieldToModel(input));
      input.addEventListener('change', () => syncFieldToModel(input));
    });

    // Add deliverable
    container.querySelectorAll('[data-action="add-deliverable"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pkg = findPkg(btn.dataset.svcId, btn.dataset.pkgId);
        if (!pkg) return;
        pkg.deliverables = pkg.deliverables || [];
        pkg.deliverables.push('New deliverable');
        renderPackagesForService(activeServiceId);
      });
    });

    // Add column add-on
    container.querySelectorAll('[data-action="add-col-addon"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pkg = findPkg(btn.dataset.svcId, btn.dataset.pkgId);
        if (!pkg) return;
        pkg.columnAddons = pkg.columnAddons || [];
        const idx = pkg.columnAddons.length;
        pkg.columnAddons.push({
          id: `${btn.dataset.pkgId}-a${idx + 1}`,
          name: 'New add-on',
          price: 0,
          priceType: 'onetime',
        });
        renderPackagesForService(activeServiceId);
      });
    });

    // Remove row buttons
    container.querySelectorAll('.btn-remove-row').forEach(btn => {
      btn.addEventListener('click', () => {
        const pkg   = findPkg(btn.dataset.svcId, btn.dataset.pkgId);
        const field = btn.dataset.field;
        const idx   = parseInt(btn.dataset.idx, 10);
        if (!pkg) return;

        if (field === 'deliverables') {
          pkg.deliverables.splice(idx, 1);
        } else if (field === 'columnAddons') {
          pkg.columnAddons.splice(idx, 1);
        }
        renderPackagesForService(activeServiceId);
      });
    });

    // Save package button (saves entire service to API)
    container.querySelectorAll('[data-action="save-pkg"]').forEach(btn => {
      btn.addEventListener('click', () => savePackages());
    });

    // Discard button
    container.querySelectorAll('[data-action="discard"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = el('pkgcard-' + btn.dataset.pkgId);
        if (card) card.classList.remove('open');
      });
    });
  }

  function syncFieldToModel(input) {
    const svcId = input.dataset.svcId;
    const pkgId = input.dataset.pkgId;
    const field = input.dataset.field;
    const idx   = input.dataset.idx !== undefined ? parseInt(input.dataset.idx, 10) : null;

    const pkg = findPkg(svcId, pkgId);
    if (!pkg) return;

    const val = input.value;

    if (field === 'tier')        pkg.tier     = val;
    if (field === 'name')        pkg.name     = val;
    if (field === 'price')       pkg.price    = parseFloat(val) || 0;
    if (field === 'priceType')   pkg.priceType = val;
    if (field === 'tagline')     pkg.tagline  = val;
    if (field === 'video_url')   pkg.video_url = val;
    if (field === 'featured')    pkg.featured  = val === 'true';
    if (field === 'setupFee')    pkg.setupFee  = parseFloat(val) || 0;

    if (field === 'deliverables' && idx !== null) {
      pkg.deliverables[idx] = val;
    }
    if (field === 'colAddonName' && idx !== null) {
      if (!pkg.columnAddons[idx]) return;
      pkg.columnAddons[idx].name = val;
    }
    if (field === 'colAddonPrice' && idx !== null) {
      if (!pkg.columnAddons[idx]) return;
      pkg.columnAddons[idx].price = parseFloat(val) || 0;
    }
    if (field === 'colAddonType' && idx !== null) {
      if (!pkg.columnAddons[idx]) return;
      pkg.columnAddons[idx].priceType = val;
    }
  }

  function findPkg(svcId, pkgId) {
    const svc = data.services.find(s => s.id === svcId);
    if (!svc) return null;
    return svc.packages.find(p => p.id === pkgId) || null;
  }

  function findSvc(svcId) {
    return data.services.find(s => s.id === svcId) || null;
  }

  /* ----------------------------------------------------------
     SHARED ADD-ONS
  ---------------------------------------------------------- */
  function renderSharedAddonsForService(svcId) {
    const svc = findSvc(svcId);
    const container = el('shared-addon-list');
    if (!svc || !container) return;

    container.innerHTML = (svc.sharedAddons || []).map((a, i) => `
      <div class="pkg-admin-card open" id="sacard-admin-${a.id}">
        <div class="pkg-admin-header" style="cursor:default;">
          <span class="pkg-admin-name">${escapeHtml(a.name)}</span>
          <button class="btn-danger" data-action="remove-shared-addon" data-svc-id="${svcId}" data-idx="${i}">Remove</button>
        </div>
        <div class="pkg-admin-body">
          <div class="admin-form-grid">
            <div class="admin-field span2">
              <label>Name</label>
              <input type="text" value="${escapeHtml(a.name)}"
                     data-svc-id="${svcId}" data-sa-idx="${i}" data-sa-field="name" />
            </div>
            <div class="admin-field span2">
              <label>Description</label>
              <input type="text" value="${escapeHtml(a.description || '')}"
                     data-svc-id="${svcId}" data-sa-idx="${i}" data-sa-field="description" />
            </div>
            <div class="admin-field">
              <label>Price</label>
              <input type="number" value="${a.price}"
                     data-svc-id="${svcId}" data-sa-idx="${i}" data-sa-field="price" />
            </div>
            <div class="admin-field">
              <label>Billing type</label>
              <select data-svc-id="${svcId}" data-sa-idx="${i}" data-sa-field="priceType">
                <option value="monthly" ${a.priceType === 'monthly' ? 'selected' : ''}>/mo</option>
                <option value="onetime" ${a.priceType === 'onetime' ? 'selected' : ''}>one-time</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    // Sync shared addon fields
    container.querySelectorAll('[data-sa-field]').forEach(input => {
      input.addEventListener('input', () => syncSharedAddonField(input));
      input.addEventListener('change', () => syncSharedAddonField(input));
    });

    // Remove shared addon
    container.querySelectorAll('[data-action="remove-shared-addon"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const svc = findSvc(btn.dataset.svcId);
        if (!svc) return;
        const idx = parseInt(btn.dataset.idx, 10);
        svc.sharedAddons.splice(idx, 1);
        renderSharedAddonsForService(activeServiceId);
      });
    });

    // Add shared addon button
    const addBtn = el('btn-add-shared-addon');
    if (addBtn) {
      addBtn.onclick = () => {
        const svc = findSvc(activeServiceId);
        if (!svc) return;
        svc.sharedAddons = svc.sharedAddons || [];
        const newId = activeServiceId + '-sa' + (svc.sharedAddons.length + 1);
        svc.sharedAddons.push({ id: newId, name: 'New add-on', description: '', price: 0, priceType: 'onetime' });
        renderSharedAddonsForService(activeServiceId);
      };
    }
  }

  function syncSharedAddonField(input) {
    const svc = findSvc(input.dataset.svcId);
    if (!svc) return;
    const idx   = parseInt(input.dataset.saIdx, 10);
    const field = input.dataset.saField;
    const val   = input.value;
    if (!svc.sharedAddons[idx]) return;

    if (field === 'name')        svc.sharedAddons[idx].name        = val;
    if (field === 'description') svc.sharedAddons[idx].description = val;
    if (field === 'price')       svc.sharedAddons[idx].price       = parseFloat(val) || 0;
    if (field === 'priceType')   svc.sharedAddons[idx].priceType   = val;
  }

  /* ----------------------------------------------------------
     SAVE PACKAGES TO API
  ---------------------------------------------------------- */
  async function savePackages() {
    const saveBtn = el('btn-save-packages');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Saving…'; }

    try {
      if (!CONFIG.api_base_url.startsWith('YOUR_')) {
        await apiPut('/packages', { services: data.services });
      }
      showToast('Packages saved successfully!', 'success');
    } catch (_err) {
      showToast('Could not reach the API — changes are saved locally.', 'error');
    } finally {
      if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = '&#x2713; Save all changes'; }
    }
  }

  /* ----------------------------------------------------------
     CONFIG FORM
  ---------------------------------------------------------- */
  function populateConfigForm() {
    const cfg = data.config || {};
    setVal('cfg-admin-email',  cfg.admin_email  || CONFIG.admin_email);
    setVal('cfg-admin-phone',  cfg.admin_phone  || CONFIG.admin_phone);
    setVal('cfg-intro-text',   cfg.intro_text   || '');
    setVal('cfg-ejs-key',      CONFIG.emailjs_public_key.startsWith('YOUR_') ? '' : CONFIG.emailjs_public_key);
    setVal('cfg-ejs-service',  CONFIG.emailjs_service_id.startsWith('YOUR_') ? '' : CONFIG.emailjs_service_id);
    setVal('cfg-ejs-template', CONFIG.emailjs_template_id.startsWith('YOUR_') ? '' : CONFIG.emailjs_template_id);
    setVal('cfg-ejs-notify',   CONFIG.emailjs_admin_notify_template_id && !CONFIG.emailjs_admin_notify_template_id.startsWith('YOUR_') ? CONFIG.emailjs_admin_notify_template_id : '');
    setVal('cfg-gscript',      CONFIG.google_script_url.startsWith('YOUR_') ? '' : CONFIG.google_script_url);
    setVal('cfg-clickup-token',CONFIG.clickup_api_token && !CONFIG.clickup_api_token.startsWith('YOUR_') ? CONFIG.clickup_api_token : '');
    setVal('cfg-clickup-list', CONFIG.clickup_list_id && !CONFIG.clickup_list_id.startsWith('YOUR_') ? CONFIG.clickup_list_id : '');
  }

  function setVal(id, val) {
    const el_ = el(id);
    if (el_) el_.value = val || '';
  }

  async function saveConfig() {
    const saveBtn = el('btn-save-config');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Saving…'; }

    // Validate passwords
    const newPw  = (el('cfg-new-password')     || {}).value || '';
    const confPw = (el('cfg-confirm-password') || {}).value || '';
    if (newPw && newPw !== confPw) {
      showToast('Passwords do not match.', 'error');
      if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = '&#x2713; Save settings'; }
      return;
    }
    if (newPw) {
      localStorage.setItem(ADMIN_STORAGE_KEY + '_hash', hashSimple(newPw));
    }

    const updatedConfig = {
      admin_email: (el('cfg-admin-email') || {}).value || '',
      admin_phone: (el('cfg-admin-phone') || {}).value || '',
      intro_text:  (el('cfg-intro-text')  || {}).value || '',
    };

    data.config = updatedConfig;

    try {
      if (!CONFIG.api_base_url.startsWith('YOUR_')) {
        await apiPut('/config', updatedConfig);
      }
      showToast('Settings saved!', 'success');
    } catch (_err) {
      showToast('Could not reach the API — settings saved locally.', 'error');
    } finally {
      if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = '&#x2713; Save settings'; }
    }
  }

  /* ----------------------------------------------------------
     LEADS TABLE
  ---------------------------------------------------------- */
  function renderLeadsTable() {
    const tbody = el('leads-tbody');
    const empty = el('leads-empty');
    const count = el('leads-count');
    if (!tbody) return;

    if (count) count.textContent = filteredLeads.length + ' lead' + (filteredLeads.length !== 1 ? 's' : '');

    if (filteredLeads.length === 0) {
      tbody.innerHTML = '';
      if (empty) empty.style.display = '';
      return;
    }
    if (empty) empty.style.display = 'none';

    tbody.innerHTML = filteredLeads.map(lead => {
      const date = lead.submitted_at
        ? new Date(lead.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : '—';
      return `
        <tr>
          <td class="lead-company">${escapeHtml(lead.company || '—')}</td>
          <td>${escapeHtml(lead.contact_name || '—')}</td>
          <td class="lead-email"><a href="mailto:${escapeHtml(lead.contact_email || '')}">${escapeHtml(lead.contact_email || '—')}</a></td>
          <td><a href="tel:${escapeHtml((lead.contact_phone || '').replace(/\D/g,''))}">${escapeHtml(lead.contact_phone || '—')}</a></td>
          <td><span class="lead-source-badge">${escapeHtml(lead.source || '—')}</span></td>
          <td>${escapeHtml(date)}</td>
        </tr>
      `;
    }).join('');
  }

  function setupLeadsSearch() {
    const searchInput = el('leads-search');
    if (!searchInput) return;
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase().trim();
      if (!q) {
        filteredLeads = [...leads];
      } else {
        filteredLeads = leads.filter(l =>
          (l.company || '').toLowerCase().includes(q) ||
          (l.contact_name || '').toLowerCase().includes(q) ||
          (l.contact_email || '').toLowerCase().includes(q) ||
          (l.source || '').toLowerCase().includes(q)
        );
      }
      renderLeadsTable();
    });
  }

  function setupExportCsv() {
    const btn = el('btn-export-leads');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const rows = [
        ['Company', 'Contact Name', 'Email', 'Phone', 'Source', 'Date'],
        ...leads.map(l => [
          l.company, l.contact_name, l.contact_email, l.contact_phone, l.source,
          l.submitted_at ? new Date(l.submitted_at).toLocaleDateString() : '',
        ]),
      ];
      const csv = rows.map(r => r.map(v => `"${(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = 'redcube-leads.csv';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  /* ----------------------------------------------------------
     TABS
  ---------------------------------------------------------- */
  function setupTabs() {
    const tabs = document.querySelectorAll('.admin-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.admin-tab-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        const panel = el('tab-' + tab.dataset.tab);
        if (panel) panel.classList.add('active');

        // Lazy load leads when switching to leads tab
        if (tab.dataset.tab === 'leads' && leads.length === 0) {
          loadLeads();
        }
      });
    });
  }

  /* ----------------------------------------------------------
     SAVE BUTTONS (global)
  ---------------------------------------------------------- */
  function setupSaveButtons() {
    const savePackagesBtn = el('btn-save-packages');
    const saveConfigBtn   = el('btn-save-config');

    if (savePackagesBtn) savePackagesBtn.addEventListener('click', savePackages);
    if (saveConfigBtn)   saveConfigBtn.addEventListener('click', saveConfig);
  }

  /* ----------------------------------------------------------
     LOGIN / LOGOUT
  ---------------------------------------------------------- */
  function setupAuth() {
    const loginForm = el('login-form');
    const logoutBtn = el('logout-btn');

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pw = (el('login-password') || {}).value || '';
        if (login(pw)) {
          showAdminApp();
        } else {
          const err = el('login-error');
          if (err) err.classList.add('visible');
        }
      });
    }

    if (logoutBtn) logoutBtn.addEventListener('click', logout);
  }

  function showAdminApp() {
    const loginScreen = el('login-screen');
    const adminApp    = el('admin-app');
    if (loginScreen) loginScreen.style.display = 'none';
    if (adminApp) adminApp.classList.add('visible');
    loadData();
  }

  /* ----------------------------------------------------------
     BOOT
  ---------------------------------------------------------- */
  function boot() {
    setupAuth();
    setupTabs();
    setupSaveButtons();
    setupLeadsSearch();
    setupExportCsv();

    // Auto-show app if already logged in this session
    if (isLoggedIn()) {
      showAdminApp();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
