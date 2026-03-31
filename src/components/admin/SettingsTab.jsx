import { useState } from 'react'
import { CONFIG, isConfigured } from '../../config.js'
import { updatePassword } from './LoginScreen.jsx'

// Defined outside component so React never sees a new function reference on re-render
function Field({ id, label, hint, children }) {
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && <span className="admin-hint">{hint}</span>}
    </div>
  )
}

export default function SettingsTab({ appConfig, onSave }) {
  const [form, setForm] = useState({
    admin_email:   appConfig?.admin_email  || CONFIG.admin_email,
    admin_phone:   appConfig?.admin_phone  || CONFIG.admin_phone,
    intro_text:    appConfig?.intro_text   || '',
    ejs_key:       isConfigured('emailjs_public_key') ? CONFIG.emailjs_public_key : '',
    ejs_service:   isConfigured('emailjs_service_id') ? CONFIG.emailjs_service_id : '',
    ejs_template:  isConfigured('emailjs_template_id') ? CONFIG.emailjs_template_id : '',
    ejs_notify:    isConfigured('emailjs_admin_notify_template_id') ? CONFIG.emailjs_admin_notify_template_id : '',
    gscript:       isConfigured('google_script_url') ? CONFIG.google_script_url : '',
    clickup_token: isConfigured('clickup_api_token') ? CONFIG.clickup_api_token : '',
    clickup_list:  isConfigured('clickup_list_id') ? CONFIG.clickup_list_id : '',
    new_password:  '',
    confirm_password: '',
  })
  const [saved, setSaved]   = useState(false)
  const [pwError, setPwError] = useState('')

  function update(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    setSaved(false)
  }

  function handleSave() {
    if (form.new_password) {
      if (form.new_password !== form.confirm_password) {
        setPwError('Passwords do not match.'); return
      }
      updatePassword(form.new_password)
      setPwError('')
    }
    onSave({ admin_email: form.admin_email, admin_phone: form.admin_phone, intro_text: form.intro_text })
    setSaved(true)
  }

  return (
    <>
      <div className="panel-header">
        <div>
          <div className="panel-title">Settings</div>
          <div className="panel-subtitle">Control contact info, integrations, and proposal copy.</div>
        </div>
        <button className="btn-primary" onClick={handleSave}>
          {saved ? '✓ Saved!' : '✓ Save settings'}
        </button>
      </div>

      {/* Contact & Branding */}
      <div className="config-section">
        <div className="config-section-title">Contact &amp; Branding</div>
        <div className="config-section-desc">These values appear in the proposal footer and notification emails.</div>
        <div className="admin-form-grid">
          <Field id="admin_email" label="Admin email">
            <input type="email" id="admin_email" value={form.admin_email} onChange={e => update('admin_email', e.target.value)} placeholder="hello@redcube.co" />
          </Field>
          <Field id="admin_phone" label="Admin phone">
            <input type="tel" id="admin_phone" value={form.admin_phone} onChange={e => update('admin_phone', e.target.value)} placeholder="(678) 877-0609" />
          </Field>
          <div className="admin-field span2">
            <label htmlFor="intro_text">Proposal intro paragraph</label>
            <textarea id="intro_text" rows={4} value={form.intro_text} onChange={e => update('intro_text', e.target.value)} placeholder="Thank you for the opportunity…" />
          </div>
        </div>
      </div>

      {/* EmailJS */}
      <div className="config-section">
        <div className="config-section-title">EmailJS Integration</div>
        <div className="config-section-desc">Find these values in your <strong>EmailJS dashboard</strong>. Used for lead notification and selections emails.</div>
        <div className="admin-form-grid">
          <Field id="ejs_key" label="Public Key"><input type="text" id="ejs_key" value={form.ejs_key} onChange={e => update('ejs_key', e.target.value)} placeholder="user_…" /></Field>
          <Field id="ejs_service" label="Service ID"><input type="text" id="ejs_service" value={form.ejs_service} onChange={e => update('ejs_service', e.target.value)} placeholder="service_…" /></Field>
          <Field id="ejs_template" label="Selections Template ID"><input type="text" id="ejs_template" value={form.ejs_template} onChange={e => update('ejs_template', e.target.value)} placeholder="template_…" /></Field>
          <Field id="ejs_notify" label="Lead Notify Template ID"><input type="text" id="ejs_notify" value={form.ejs_notify} onChange={e => update('ejs_notify', e.target.value)} placeholder="template_…" /></Field>
        </div>
      </div>

      {/* Google Sheets */}
      <div className="config-section">
        <div className="config-section-title">Google Sheets Integration</div>
        <div className="config-section-desc">Deployed Web App URL from Google Apps Script. Intake form submissions append as rows to "RedCube Leads".</div>
        <div className="admin-form-grid">
          <div className="admin-field span2">
            <label htmlFor="gscript">Web App URL</label>
            <input type="url" id="gscript" value={form.gscript} onChange={e => update('gscript', e.target.value)} placeholder="https://script.google.com/macros/s/…/exec" />
          </div>
        </div>
      </div>

      {/* ClickUp */}
      <div className="config-section">
        <div className="config-section-title">ClickUp Integration <span style={{ fontSize: 12, color: '#666', fontWeight: 400 }}>(optional)</span></div>
        <div className="config-section-desc">Creates a ClickUp task on each lead submission.</div>
        <div className="admin-form-grid">
          <Field id="clickup_token" label="API Token"><input type="text" id="clickup_token" value={form.clickup_token} onChange={e => update('clickup_token', e.target.value)} placeholder="pk_…" /></Field>
          <Field id="clickup_list" label="List ID"><input type="text" id="clickup_list" value={form.clickup_list} onChange={e => update('clickup_list', e.target.value)} placeholder="123456789" /></Field>
        </div>
      </div>

      {/* Password */}
      <div className="config-section">
        <div className="config-section-title">Admin Password</div>
        <div className="config-section-desc">Leave blank to keep the current password.</div>
        <div className="admin-form-grid">
          <Field id="new_password" label="New password"><input type="password" id="new_password" value={form.new_password} onChange={e => update('new_password', e.target.value)} placeholder="Leave blank to keep current" /></Field>
          <Field id="confirm_password" label="Confirm new password"><input type="password" id="confirm_password" value={form.confirm_password} onChange={e => update('confirm_password', e.target.value)} placeholder="Repeat new password" /></Field>
        </div>
        {pwError && <p style={{ color: '#E8172B', fontSize: 13, marginTop: 8 }}>{pwError}</p>}
      </div>
    </>
  )
}
