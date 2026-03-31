import { useState } from 'react'
import { useProposal } from '../../context/ProposalContext.jsx'
import { submitToGoogleSheet, submitLeadToApi, createClickUpTask } from '../../lib/integrations.js'
import { CONFIG, isConfigured } from '../../config.js'
import emailjs from '@emailjs/browser'

// Defined outside component — prevents unmount/remount on every keystroke
function Field({ id, label, optional, error, children }) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}{optional && <span className="optional"> (optional)</span>}</label>
      {children}
      {error && <span className="field-error visible">{error}</span>}
    </div>
  )
}

export default function IntakeForm() {
  const { dispatch } = useProposal()
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)
  const [showBanner, setShowBanner] = useState(false)

  const [form, setForm] = useState({
    company: '', website: '', contact_name: '', contact_email: '',
    contact_phone: '', address: '', source: '',
  })

  function update(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: false }))
  }

  function validate() {
    const e = {}
    if (!form.company.trim())        e.company = 'Please enter your company name.'
    if (!form.contact_name.trim())   e.contact_name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact_email.trim())) e.contact_email = 'Please enter a valid email.'
    if (!form.contact_phone.trim())  e.contact_phone = 'Please enter your phone number.'
    if (!form.source)                e.source = 'Please select an option.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)

    const leadData = { ...form, submitted_at: new Date().toISOString() }

    const results = await Promise.allSettled([
      submitToGoogleSheet(leadData),
      submitAdminNotification(leadData),
      submitLeadToApi(leadData),
      createClickUpTask(leadData),
    ])

    if (results.some(r => r.status === 'rejected')) {
      setShowBanner(true)
    }

    dispatch({ type: 'INTAKE_SUBMITTED', lead: leadData })

    // After 500ms fade, reveal proposal
    setTimeout(() => dispatch({ type: 'REVEAL_PROPOSAL' }), 500)
  }

  async function submitAdminNotification(data) {
    if (!isConfigured('emailjs_public_key')) return
    await emailjs.send(
      CONFIG.emailjs_service_id,
      CONFIG.emailjs_admin_notify_template_id,
      {
        to_email: CONFIG.admin_email,
        company: data.company, contact_name: data.contact_name,
        contact_email: data.contact_email, contact_phone: data.contact_phone,
        source: data.source, website: data.website || 'N/A',
        address: data.address || 'N/A', submitted_at: data.submitted_at,
      }
    )
  }

  return (
    <>
      {showBanner && (
        <div className="intake-error-banner visible">
          We had trouble sending your info — please email{' '}
          <a href="mailto:hello@redcube.co">hello@redcube.co</a>
        </div>
      )}

      <form id="intake-form" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <Field id="company" label="Company name" error={errors.company}>
            <input
              type="text" id="company" placeholder="Acme Corp"
              value={form.company} onChange={e => update('company', e.target.value)}
              className={errors.company ? 'error' : ''} autoComplete="organization"
            />
          </Field>
          <Field id="website" label="Website" optional>
            <input
              type="url" id="website" placeholder="https://yoursite.com"
              value={form.website} onChange={e => update('website', e.target.value)}
              autoComplete="url"
            />
          </Field>
        </div>

        <div className="form-row">
          <Field id="contact_name" label="Contact name" error={errors.contact_name}>
            <input
              type="text" id="contact_name" placeholder="Jane Smith"
              value={form.contact_name} onChange={e => update('contact_name', e.target.value)}
              className={errors.contact_name ? 'error' : ''} autoComplete="name"
            />
          </Field>
          <Field id="contact_email" label="Contact email" error={errors.contact_email}>
            <input
              type="email" id="contact_email" placeholder="jane@acme.com"
              value={form.contact_email} onChange={e => update('contact_email', e.target.value)}
              className={errors.contact_email ? 'error' : ''} autoComplete="email"
            />
          </Field>
        </div>

        <div className="form-row">
          <Field id="contact_phone" label="Contact phone" error={errors.contact_phone}>
            <input
              type="tel" id="contact_phone" placeholder="(555) 000-0000"
              value={form.contact_phone} onChange={e => update('contact_phone', e.target.value)}
              className={errors.contact_phone ? 'error' : ''} autoComplete="tel"
            />
          </Field>
          <Field id="address" label="Address" optional>
            <input
              type="text" id="address" placeholder="123 Main St, Atlanta, GA"
              value={form.address} onChange={e => update('address', e.target.value)}
              autoComplete="street-address"
            />
          </Field>
        </div>

        <div className="form-group">
          <label htmlFor="source">How did you hear about us?</label>
          <select
            id="source" value={form.source}
            onChange={e => update('source', e.target.value)}
            className={errors.source ? 'error' : ''}
          >
            <option value="" disabled>Select one…</option>
            <option>Google Search</option>
            <option>Social Media</option>
            <option>Referral</option>
            <option>RedCube Website</option>
            <option>Other</option>
          </select>
          {errors.source && <span className="field-error visible">{errors.source}</span>}
        </div>

        <button type="submit" className="intake-submit-btn" disabled={loading}>
          {loading ? 'Loading…' : 'See our packages →'}
        </button>
      </form>

      <p className="intake-privacy">
        Your info is only shared with RedCube Creative and never sold or distributed.
      </p>
    </>
  )
}
