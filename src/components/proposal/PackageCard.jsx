import { useProposal } from '../../context/ProposalContext.jsx'
import { formatMoney } from '../../lib/pricing.js'

export default function PackageCard({ svc, pkg }) {
  const { state, dispatch, getPkgTotal } = useProposal()

  const isSelected = state.selectedPackages[svc.id] === pkg.id
  const totals     = getPkgTotal(svc.id, pkg.id)
  const isMonthly  = pkg.priceType === 'monthly'

  function toggleSelect() {
    dispatch({ type: 'SELECT_PACKAGE', serviceId: svc.id, packageId: pkg.id })
  }

  function toggleColumnAddon(addonId, checked) {
    dispatch({ type: 'TOGGLE_COLUMN_ADDON', addonId, checked })
  }

  // Card class: featured uses muted dark red; selected uses bright brand red
  const cardClass = [
    'package-card',
    pkg.featured  ? 'featured'  : '',
    isSelected    ? 'selected'  : '',
  ].filter(Boolean).join(' ')

  // Total display
  const totalDisplay = isMonthly
    ? <>{formatMoney(totals.monthly)}<span className="pkg-price-period">/mo</span></>
    : <>{formatMoney(totals.onetime)}</>

  const totalBreakdown = isMonthly && totals.onetime > 0
    ? `Plus ${formatMoney(totals.onetime)} one-time add-ons`
    : null

  return (
    <div className={cardClass}>
      <div className="pkg-tier-badge">{pkg.tier}</div>

      {pkg.featured && (
        <div className="most-popular-badge">★ Most Popular</div>
      )}

      <div className="pkg-name">{pkg.name}</div>

      <div className="pkg-price-wrap">
        <div className="pkg-price">
          {formatMoney(pkg.price)}
          {isMonthly && <span className="pkg-price-period">/mo</span>}
        </div>
      </div>

      {isMonthly && pkg.setupFee === 0 && (
        <div className="pkg-setup-fee">$0 setup · website build included</div>
      )}

      <div className="pkg-tagline">{pkg.tagline}</div>

      {pkg.video_url && (
        <button
          className="pkg-video-btn"
          onClick={() => dispatch({ type: 'OPEN_LIGHTBOX', url: pkg.video_url })}
        >
          <span className="play-icon">▶</span> Watch overview
        </button>
      )}

      <ul className="deliverables-list">
        {pkg.deliverables.map((d, i) => (
          <li key={i} className="deliverable-item">{d}</li>
        ))}
      </ul>

      {pkg.columnAddons?.length > 0 && (
        <>
          <div className="card-addons-divider"><span>Add-ons</span></div>
          <div className="card-addon-list">
            {pkg.columnAddons.map(addon => {
              const checked = !!state.checkedColumnAddons[addon.id]
              const priceLabel = formatMoney(addon.price) + (addon.priceType === 'monthly' ? '/mo' : ' one-time')
              return (
                <label key={addon.id} className="card-addon-item">
                  <input
                    type="checkbox"
                    className="column-addon-cb"
                    checked={checked}
                    onChange={e => toggleColumnAddon(addon.id, e.target.checked)}
                  />
                  <div className="card-addon-label">
                    <div className="card-addon-name">{addon.name}</div>
                    <div className="card-addon-price">+{priceLabel}</div>
                  </div>
                </label>
              )
            })}
          </div>
        </>
      )}

      <div className="pkg-total-block">
        <div className="pkg-total-label">Your total</div>
        <div className="pkg-total-value">{totalDisplay}</div>
        {totalBreakdown && <div className="pkg-total-breakdown">{totalBreakdown}</div>}
      </div>

      <button className="select-pkg-btn" onClick={toggleSelect}>
        {isSelected ? '✓ Selected' : `Select ${pkg.name}`}
      </button>
    </div>
  )
}
