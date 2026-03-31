import { useState } from 'react'
import { formatMoney } from '../../lib/pricing.js'

// ── Repeater helpers ──────────────────────────────────────────────────────────
function DeliverableRepeater({ deliverables, onChange }) {
  function update(i, val) {
    const next = [...deliverables]
    next[i] = val
    onChange(next)
  }
  function remove(i) { onChange(deliverables.filter((_, idx) => idx !== i)) }
  function add()     { onChange([...deliverables, 'New deliverable']) }

  return (
    <div className="repeater-section">
      <div className="repeater-label">
        Deliverables
        <button className="btn-add-row" onClick={add}>+ Add deliverable</button>
      </div>
      <div className="repeater-list">
        {deliverables.map((d, i) => (
          <div key={i} className="repeater-item">
            <input type="text" value={d} onChange={e => update(i, e.target.value)} placeholder="Deliverable…" />
            <button className="btn-icon" onClick={() => remove(i)} title="Remove">✕</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function ColumnAddonRepeater({ addons, onChange }) {
  function updateField(i, field, val) {
    const next = addons.map((a, idx) => idx === i ? { ...a, [field]: field === 'price' ? parseFloat(val) || 0 : val } : a)
    onChange(next)
  }
  function remove(i) { onChange(addons.filter((_, idx) => idx !== i)) }
  function add() {
    onChange([...addons, { id: `addon-${Date.now()}`, name: 'New add-on', price: 0, priceType: 'onetime' }])
  }

  return (
    <div className="repeater-section">
      <div className="repeater-label">
        Column add-ons
        <button className="btn-add-row" onClick={add}>+ Add column add-on</button>
      </div>
      <div className="repeater-list">
        {addons.map((a, i) => (
          <div key={a.id} className="repeater-item">
            <input type="text" value={a.name} onChange={e => updateField(i, 'name', e.target.value)} placeholder="Add-on name…" />
            <input type="number" value={a.price} onChange={e => updateField(i, 'price', e.target.value)} className="price-input" placeholder="Price" />
            <select className="type-select" value={a.priceType} onChange={e => updateField(i, 'priceType', e.target.value)}>
              <option value="monthly">/mo</option>
              <option value="onetime">one-time</option>
            </select>
            <button className="btn-icon" onClick={() => remove(i)} title="Remove">✕</button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Package accordion card ────────────────────────────────────────────────────
function PackageAdminCard({ svc, pkg, onUpdate }) {
  const [open, setOpen] = useState(false)

  function set(field, val) {
    onUpdate(svc.id, pkg.id, { ...pkg, [field]: val })
  }

  const priceDisplay = formatMoney(pkg.price) + (pkg.priceType === 'monthly' ? '/mo' : '')

  return (
    <div className={`pkg-admin-card ${open ? 'open' : ''}`}>
      <div className="pkg-admin-header" onClick={() => setOpen(o => !o)}>
        <div className="pkg-admin-header-left">
          <span className="pkg-admin-tier">{pkg.tier}</span>
          <span className="pkg-admin-name">{pkg.name}</span>
        </div>
        <div className="pkg-admin-actions">
          <span className="pkg-admin-price">{priceDisplay}</span>
          <span className="pkg-admin-chevron">▾</span>
        </div>
      </div>

      {open && (
        <div className="pkg-admin-body">
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Tier label</label>
              <input type="text" value={pkg.tier} onChange={e => set('tier', e.target.value)} />
            </div>
            <div className="admin-field">
              <label>Package name</label>
              <input type="text" value={pkg.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div className="admin-field">
              <label>Base price</label>
              <input type="number" value={pkg.price} onChange={e => set('price', parseFloat(e.target.value) || 0)} />
            </div>
            <div className="admin-field">
              <label>Billing type</label>
              <select value={pkg.priceType} onChange={e => set('priceType', e.target.value)}>
                <option value="monthly">Monthly (/mo)</option>
                <option value="onetime">One-time</option>
              </select>
            </div>
            <div className="admin-field span2">
              <label>Tagline</label>
              <input type="text" value={pkg.tagline || ''} onChange={e => set('tagline', e.target.value)} />
            </div>
            <div className="admin-field span2">
              <label>Video URL <span style={{ fontSize: 12, color: '#666' }}>(optional — YouTube or Vimeo)</span></label>
              <input type="url" value={pkg.video_url || ''} onChange={e => set('video_url', e.target.value)} placeholder="https://youtube.com/watch?v=…" />
              <span className="admin-hint">If filled, a "Watch overview" button appears on the card.</span>
            </div>
            <div className="admin-field">
              <label>Featured ("Most Popular")</label>
              <select value={String(pkg.featured)} onChange={e => set('featured', e.target.value === 'true')}>
                <option value="false">No</option>
                <option value="true">Yes</option>
              </select>
            </div>
            {pkg.priceType === 'monthly' && (
              <div className="admin-field">
                <label>Setup fee</label>
                <input type="number" value={pkg.setupFee ?? 0} onChange={e => set('setupFee', parseFloat(e.target.value) || 0)} />
              </div>
            )}
          </div>

          <DeliverableRepeater
            deliverables={pkg.deliverables || []}
            onChange={v => set('deliverables', v)}
          />
          <ColumnAddonRepeater
            addons={pkg.columnAddons || []}
            onChange={v => set('columnAddons', v)}
          />

          <div className="pkg-save-bar">
            <button className="btn-secondary" onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Shared addon card ─────────────────────────────────────────────────────────
function SharedAddonAdminCard({ addon, onUpdate, onRemove }) {
  function set(field, val) {
    onUpdate({ ...addon, [field]: field === 'price' ? parseFloat(val) || 0 : val })
  }

  return (
    <div className="pkg-admin-card open">
      <div className="pkg-admin-header" style={{ cursor: 'default' }}>
        <span className="pkg-admin-name">{addon.name}</span>
        <button className="btn-danger" onClick={onRemove}>Remove</button>
      </div>
      <div className="pkg-admin-body">
        <div className="admin-form-grid">
          <div className="admin-field span2">
            <label>Name</label>
            <input type="text" value={addon.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div className="admin-field span2">
            <label>Description</label>
            <input type="text" value={addon.description || ''} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="admin-field">
            <label>Price</label>
            <input type="number" value={addon.price} onChange={e => set('price', e.target.value)} />
          </div>
          <div className="admin-field">
            <label>Billing type</label>
            <select value={addon.priceType} onChange={e => set('priceType', e.target.value)}>
              <option value="monthly">/mo</option>
              <option value="onetime">one-time</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main PackagesTab ──────────────────────────────────────────────────────────
export default function PackagesTab({ services, onServicesChange, onSave, saving }) {
  const [activeSvcId, setActiveSvcId] = useState(services[0]?.id || null)

  const activeSvc = services.find(s => s.id === activeSvcId)

  function updatePackage(svcId, pkgId, updatedPkg) {
    const next = services.map(s =>
      s.id !== svcId ? s : {
        ...s,
        packages: s.packages.map(p => p.id === pkgId ? updatedPkg : p),
      }
    )
    onServicesChange(next)
  }

  function updateSharedAddon(svcId, addonId, updatedAddon) {
    const next = services.map(s =>
      s.id !== svcId ? s : {
        ...s,
        sharedAddons: s.sharedAddons.map(a => a.id === addonId ? updatedAddon : a),
      }
    )
    onServicesChange(next)
  }

  function removeSharedAddon(svcId, addonId) {
    const next = services.map(s =>
      s.id !== svcId ? s : { ...s, sharedAddons: s.sharedAddons.filter(a => a.id !== addonId) }
    )
    onServicesChange(next)
  }

  function addSharedAddon(svcId) {
    const next = services.map(s =>
      s.id !== svcId ? s : {
        ...s,
        sharedAddons: [...(s.sharedAddons || []), {
          id: `${svcId}-sa-${Date.now()}`,
          name: 'New add-on',
          description: '',
          price: 0,
          priceType: 'onetime',
        }],
      }
    )
    onServicesChange(next)
  }

  return (
    <>
      <div className="panel-header">
        <div>
          <div className="panel-title">Packages &amp; Pricing</div>
          <div className="panel-subtitle">Edit package names, prices, deliverables, and add-ons for each service.</div>
        </div>
        <button className="btn-primary" onClick={onSave} disabled={saving}>
          {saving ? 'Saving…' : '✓ Save all changes'}
        </button>
      </div>

      {/* Service group tabs */}
      <div className="service-group-tabs">
        {services.map(svc => (
          <button
            key={svc.id}
            className={`service-group-tab ${svc.id === activeSvcId ? 'active' : ''}`}
            onClick={() => setActiveSvcId(svc.id)}
          >
            {svc.emoji} {svc.name}
          </button>
        ))}
      </div>

      {activeSvc && (
        <>
          {/* Package cards */}
          <div className="pkg-admin-list">
            {activeSvc.packages.map(pkg => (
              <PackageAdminCard
                key={pkg.id}
                svc={activeSvc}
                pkg={pkg}
                onUpdate={updatePackage}
              />
            ))}
          </div>

          {/* Shared add-ons */}
          <div style={{ marginTop: 32 }}>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Shared Add-ons</div>
            <div style={{ fontSize: 13, color: '#888', marginBottom: 20 }}>
              These add-ons appear below the package columns for {activeSvc.name}.
            </div>
            <div className="pkg-admin-list">
              {(activeSvc.sharedAddons || []).map(addon => (
                <SharedAddonAdminCard
                  key={addon.id}
                  addon={addon}
                  onUpdate={updated => updateSharedAddon(activeSvc.id, addon.id, updated)}
                  onRemove={() => removeSharedAddon(activeSvc.id, addon.id)}
                />
              ))}
            </div>
            <button
              className="btn-add-row"
              style={{ marginTop: 12 }}
              onClick={() => addSharedAddon(activeSvc.id)}
            >
              + Add shared add-on
            </button>
          </div>
        </>
      )}
    </>
  )
}
