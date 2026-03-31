import { useState } from 'react'
import { useProposal } from '../../context/ProposalContext.jsx'
import { formatMoney } from '../../lib/pricing.js'
import { saveSelectionsToApi } from '../../lib/integrations.js'
import { CONFIG, isConfigured } from '../../config.js'
import emailjs from '@emailjs/browser'

export default function EmailModal() {
  const { state, dispatch, totalMonthly, totalOnetime } = useProposal()
  const [clientEmail, setClientEmail] = useState(state.lead.contact_email || '')
  const [emailError, setEmailError]   = useState(false)
  const [sending, setSending]         = useState(false)

  if (!state.emailModalOpen) return null

  function close() { dispatch({ type: 'CLOSE_EMAIL_MODAL' }) }

  function buildSummaryRows() {
    const rows = []
    for (const svc of state.services) {
      const pkgId = state.selectedPackages[svc.id]
      if (!pkgId) continue
      const pkg = svc.packages.find(p => p.id === pkgId)
      if (!pkg) continue

      rows.push({ type: 'section', label: svc.name })
      rows.push({ type: 'row', label: `${pkg.tier} — ${pkg.name}`, value: `${formatMoney(pkg.price)}${pkg.priceType === 'monthly' ? '/mo' : ''}` })

      for (const a of (pkg.columnAddons || [])) {
        if (state.checkedColumnAddons[a.id]) {
          rows.push({ type: 'row', label: `+ ${a.name}`, value: `+${formatMoney(a.price)}${a.priceType === 'monthly' ? '/mo' : ''}` })
        }
      }
      for (const a of (svc.sharedAddons || [])) {
        if (state.checkedSharedAddons[a.id]) {
          rows.push({ type: 'row', label: `+ ${a.name}`, value: `+${formatMoney(a.price)}${a.priceType === 'monthly' ? '/mo' : ''}` })
        }
      }
    }
    return rows
  }

  async function handleSend() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail.trim())) {
      setEmailError(true); return
    }
    setEmailError(false)
    setSending(true)

    const summaryText = buildSummaryRows()
      .map(r => r.type === 'section' ? `\n[${r.label}]` : `${r.label}: ${r.value}`)
      .join('\n')

    try {
      if (isConfigured('emailjs_public_key')) {
        const params = {
          client_name:  state.lead.contact_name || clientEmail,
          company:      state.lead.company || '',
          summary:      summaryText,
          submitted_at: new Date().toLocaleString(),
        }
        await emailjs.send(CONFIG.emailjs_service_id, CONFIG.emailjs_template_id, { ...params, to_email: clientEmail.trim() })
        await emailjs.send(CONFIG.emailjs_service_id, CONFIG.emailjs_template_id, { ...params, to_email: CONFIG.admin_email })
      }

      await saveSelectionsToApi({
        lead: state.lead,
        client_email: clientEmail.trim(),
        selected_packages: state.selectedPackages,
        checked_column_addons: Object.keys(state.checkedColumnAddons),
        checked_shared_addons: Object.keys(state.checkedSharedAddons),
        summary: summaryText,
        submitted_at: new Date().toISOString(),
      })

      dispatch({ type: 'EMAIL_SENT' })
    } catch (_err) {
      // Show error inline
      setEmailError(true)
    } finally {
      setSending(false)
    }
  }

  const summaryRows = buildSummaryRows()
  const adminEmail  = state.appConfig?.admin_email || CONFIG.admin_email

  return (
    <div
      id="email-modal"
      className="visible"
      role="dialog"
      aria-modal="true"
      onClick={e => { if (e.target.id === 'email-modal') close() }}
    >
      <div className="modal-card">
        <button className="modal-close" onClick={close} aria-label="Close">×</button>

        {state.emailModalPhase === 'form' ? (
          <>
            <h2 className="modal-title">Email my selections</h2>
            <p className="modal-subtitle">
              We'll send a summary of your selections to you and the RedCube team.
            </p>

            <div className="modal-summary">
              {summaryRows.length === 0
                ? <div style={{ color: '#666', fontStyle: 'italic' }}>No packages selected yet.</div>
                : summaryRows.map((r, i) => r.type === 'section'
                    ? <div key={i} className="modal-summary-section-header">{r.label}</div>
                    : <div key={i} className="modal-summary-row">
                        <span className="modal-summary-label">{r.label}</span>
                        <span className="modal-summary-value">{r.value}</span>
                      </div>
                  )
              }
              {totalMonthly > 0 && (
                <div className="modal-summary-row total-row">
                  <span className="modal-summary-label">Monthly subscription</span>
                  <span className="modal-summary-value">{formatMoney(totalMonthly)}/mo</span>
                </div>
              )}
              {totalOnetime > 0 && (
                <div className="modal-summary-row total-row">
                  <span className="modal-summary-label">One-time fees</span>
                  <span className="modal-summary-value">{formatMoney(totalOnetime)}</span>
                </div>
              )}
            </div>

            <div className="modal-email-row">
              <input
                type="email"
                placeholder="Your email address"
                value={clientEmail}
                onChange={e => { setClientEmail(e.target.value); setEmailError(false) }}
                className={emailError ? 'error' : ''}
                autoComplete="email"
              />
            </div>

            <p className="modal-admin-note">
              A copy will also be sent to the RedCube team ({adminEmail}) so we can follow up personally.
            </p>

            <button className="modal-send-btn" onClick={handleSend} disabled={sending}>
              {sending ? 'Sending…' : 'Send selections'}
            </button>
          </>
        ) : (
          <div className="modal-success visible">
            <div className="modal-success-icon">✅</div>
            <h2 className="modal-success-title">Sent!</h2>
            <p className="modal-success-text">
              Check your inbox for a copy of your selections.<br />
              The RedCube team will be in touch shortly.
            </p>
            <button className="modal-done-btn" onClick={close}>Done</button>
          </div>
        )}
      </div>
    </div>
  )
}
