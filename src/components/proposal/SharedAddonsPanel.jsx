import { useState } from 'react'
import { useProposal } from '../../context/ProposalContext.jsx'
import { formatMoney } from '../../lib/pricing.js'

export default function SharedAddonsPanel({ svc }) {
  const { state, dispatch } = useProposal()
  const [open, setOpen] = useState(false)

  if (!svc.sharedAddons?.length) return null

  const hasSelectedPkg = !!state.selectedPackages[svc.id]

  function toggle(addonId, checked) {
    dispatch({ type: 'TOGGLE_SHARED_ADDON', addonId, checked })
  }

  return (
    <div className={`shared-addons-section ${open ? 'open' : ''}`}>
      <div className="shared-addons-header" onClick={() => setOpen(o => !o)}>
        <span className="shared-addons-title">Optional add-ons for {svc.name}</span>
        <span className="shared-addons-toggle">▾</span>
      </div>

      {open && (
        <div className="shared-addons-body">
          {!hasSelectedPkg && (
            <p className="no-package-note">Select a package above to add these to your total.</p>
          )}
          <div className="shared-addons-grid">
            {svc.sharedAddons.map(addon => {
              const checked    = !!state.checkedSharedAddons[addon.id]
              const priceLabel = formatMoney(addon.price) + (addon.priceType === 'monthly' ? '/mo' : ' one-time')
              return (
                <div
                  key={addon.id}
                  className={`shared-addon-card ${checked ? 'checked' : ''}`}
                  onClick={() => toggle(addon.id, !checked)}
                >
                  <input
                    type="checkbox"
                    className="shared-addon-cb"
                    checked={checked}
                    onChange={e => toggle(addon.id, e.target.checked)}
                    onClick={e => e.stopPropagation()}
                  />
                  <div className="shared-addon-info">
                    <div className="shared-addon-name">{addon.name}</div>
                    <div className="shared-addon-desc">{addon.description}</div>
                    <div className="shared-addon-price">+{priceLabel}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
