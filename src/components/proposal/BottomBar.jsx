import { useProposal } from '../../context/ProposalContext.jsx'
import { formatMoney } from '../../lib/pricing.js'
import { CONFIG } from '../../config.js'

export default function BottomBar() {
  const { hasAnySelection, totalMonthly, totalOnetime, dispatch, state } = useProposal()

  if (!hasAnySelection) return null

  const adminEmail = state.appConfig?.admin_email || CONFIG.admin_email
  const adminPhone = state.appConfig?.admin_phone || CONFIG.admin_phone

  return (
    <div className="bottom-bar">
      <div className="bottom-totals">
        {totalMonthly > 0 && (
          <div className="bottom-bucket">
            <div className="bottom-bucket-label">Monthly subscription</div>
            <div className="bottom-bucket-value">
              {formatMoney(totalMonthly)}<span className="bottom-bucket-period">/mo</span>
            </div>
          </div>
        )}

        {totalMonthly > 0 && totalOnetime > 0 && (
          <div className="bucket-divider" />
        )}

        {totalOnetime > 0 && (
          <div className="bottom-bucket">
            <div className="bottom-bucket-label">One-time fees</div>
            <div className="bottom-bucket-value">{formatMoney(totalOnetime)}</div>
          </div>
        )}

        <div className="bottom-contact">
          Questions?{' '}
          <a href={`mailto:${adminEmail}`}>{adminEmail}</a>
          &nbsp;·&nbsp;
          <a href={`tel:${adminPhone.replace(/\D/g, '')}`}>{adminPhone}</a>
        </div>
      </div>

      <div className="bottom-actions" style={{ display: 'flex' }}>
        <button className="btn-pdf" onClick={() => window.print()}>
          ⬇ Save as PDF
        </button>
        <button className="btn-email" onClick={() => dispatch({ type: 'OPEN_EMAIL_MODAL' })}>
          ✉ Email my selections
        </button>
      </div>
    </div>
  )
}
