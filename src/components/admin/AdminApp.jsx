import { useState } from 'react'
import { CONFIG, isConfigured } from '../../config.js'
import { FALLBACK_DATA } from '../../data/fallbackData.js'
import PackagesTab from './PackagesTab.jsx'
import SettingsTab from './SettingsTab.jsx'
import LeadsTab    from './LeadsTab.jsx'
import { logout }  from './LoginScreen.jsx'

export default function AdminApp({ onLogout }) {
  const [activeTab, setActiveTab] = useState('packages')
  const [services,  setServices]  = useState(FALLBACK_DATA.services)
  const [appConfig, setAppConfig] = useState(FALLBACK_DATA.config)
  const [saving,    setSaving]    = useState(false)
  const [toast,     setToast]     = useState(null)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  async function savePackages() {
    setSaving(true)
    try {
      if (isConfigured('api_base_url')) {
        await fetch(CONFIG.api_base_url + '/packages', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ services }),
        })
      }
      showToast('Packages saved!', 'success')
    } catch {
      showToast('Could not reach the API — changes are local only.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function saveConfig(updatedConfig) {
    setAppConfig(prev => ({ ...prev, ...updatedConfig }))
    if (isConfigured('api_base_url')) {
      try {
        await fetch(CONFIG.api_base_url + '/config', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedConfig),
        })
      } catch { /* silent */ }
    }
    showToast('Settings saved!', 'success')
  }

  function handleLogout() {
    logout()
    onLogout()
  }

  const tabs = [
    { id: 'packages', label: 'Packages & Pricing' },
    { id: 'config',   label: 'Settings' },
    { id: 'leads',    label: 'Leads' },
  ]

  return (
    <div id="admin-app" className="visible">
      {/* Header */}
      <header className="admin-header">
        <div className="admin-header-left">
          <div className="admin-logo">
            <img
              src="../assets/logo.png" alt="RedCube Creative"
              style={{ height: 30 }}
              onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'flex' }}
            />
            <div className="logo-fallback" style={{ display: 'none' }}>
              <span className="logo-main">RedCube</span>
              <span className="logo-sub">Creative</span>
            </div>
          </div>
          <span className="admin-badge">Admin</span>
        </div>
        <div className="admin-header-right">
          <span className="admin-user">{appConfig.admin_email || CONFIG.admin_email}</span>
          <button className="logout-btn" onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      {/* Body */}
      <div className="admin-body">
        <div className="admin-tabs">
          {tabs.map(t => (
            <button
              key={t.id}
              className={`admin-tab ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className={`admin-tab-panel ${activeTab === 'packages' ? 'active' : ''}`}>
          <PackagesTab
            services={services}
            onServicesChange={setServices}
            onSave={savePackages}
            saving={saving}
          />
        </div>

        <div className={`admin-tab-panel ${activeTab === 'config' ? 'active' : ''}`}>
          <SettingsTab appConfig={appConfig} onSave={saveConfig} />
        </div>

        <div className={`admin-tab-panel ${activeTab === 'leads' ? 'active' : ''}`}>
          <LeadsTab />
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div id="toast-container">
          <div className={`toast ${toast.type}`}>
            <span className="toast-icon">{toast.type === 'success' ? '✓' : '✕'}</span>
            <span className="toast-msg">{toast.msg}</span>
          </div>
        </div>
      )}
    </div>
  )
}
