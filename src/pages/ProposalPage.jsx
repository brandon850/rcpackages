import { useEffect } from 'react'
import emailjs from '@emailjs/browser'
import { CONFIG, isConfigured } from '../config.js'
import { FALLBACK_DATA } from '../data/fallbackData.js'
import { useProposal } from '../context/ProposalContext.jsx'
import SiteHeader   from '../components/SiteHeader.jsx'
import IntakeForm   from '../components/intake/IntakeForm.jsx'
import ServiceSection from '../components/proposal/ServiceSection.jsx'
import BottomBar    from '../components/proposal/BottomBar.jsx'
import EmailModal   from '../components/proposal/EmailModal.jsx'
import VideoLightbox from '../components/proposal/VideoLightbox.jsx'

// Embed mode: hide header when ?embed=true
const isEmbed = new URLSearchParams(window.location.search).get('embed') === 'true'

function today() {
  return new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export default function ProposalPage() {
  const { state, dispatch } = useProposal()

  // 1. Init EmailJS once
  useEffect(() => {
    if (isConfigured('emailjs_public_key')) {
      emailjs.init({ publicKey: CONFIG.emailjs_public_key })
    }
  }, [])

  // 2. Load data from API; fall back silently
  useEffect(() => {
    async function load() {
      if (CONFIG.api_base_url.startsWith('YOUR_')) {
        dispatch({ type: 'DATA_LOADED', services: FALLBACK_DATA.services, appConfig: FALLBACK_DATA.config })
        return
      }
      try {
        const [pkgRes, cfgRes] = await Promise.all([
          fetch(CONFIG.api_base_url + '/packages', { signal: AbortSignal.timeout(5000) }),
          fetch(CONFIG.api_base_url + '/config',   { signal: AbortSignal.timeout(5000) }),
        ])
        if (!pkgRes.ok || !cfgRes.ok) throw new Error()
        const pkgData = await pkgRes.json()
        const cfgData = await cfgRes.json()
        dispatch({ type: 'DATA_LOADED', services: pkgData.services || FALLBACK_DATA.services, appConfig: cfgData || FALLBACK_DATA.config })
      } catch {
        dispatch({ type: 'DATA_LOADED', services: FALLBACK_DATA.services, appConfig: FALLBACK_DATA.config })
      }
    }
    load()
  }, [])

  const { phase, lead, services, appConfig, activeServices } = state

  const introText = appConfig?.intro_text || FALLBACK_DATA.config.intro_text

  // Track re-mount key per service so animation replays on toggle
  const mountKeys = {}
  services.forEach(svc => { mountKeys[svc.id] = activeServices.filter(id => id === svc.id).length })

  return (
    <>
      {!isEmbed && (
        <SiteHeader
          adminEmail={appConfig?.admin_email}
          adminPhone={appConfig?.admin_phone}
        />
      )}

      {/* ── Phase 1: Intake ─────────────────────────────────────────────── */}
      {(phase === 'intake' || phase === 'fading') && (
        <div id="intake-overlay" className={phase === 'fading' ? 'fade-out' : ''}>
          <div className="intake-card">
            {/* Step indicator */}
            <div className="step-indicator">
              <div className="step-item active">
                <div className="step-num">1</div>
                <span>Your info</span>
              </div>
              <div className="step-connector" />
              <div className="step-item">
                <div className="step-num">2</div>
                <span>Your packages</span>
              </div>
            </div>

            <h1 className="intake-title">Tell us about yourself</h1>
            <p className="intake-subtitle">We'll personalise your proposal and reach out to follow up.</p>

            <IntakeForm />
          </div>
        </div>
      )}

      {/* ── Phase 2: Proposal ───────────────────────────────────────────── */}
      {phase === 'proposal' && (
        <div id="proposal-wrap" className="visible fade-in">
          {/* Header */}
          <header className="proposal-header">
            <p className="proposal-prepared-for">Prepared for</p>
            <h1 className="proposal-client-name">{lead.company || 'Your Company'}</h1>
            <p className="proposal-meta">
              Prepared by RedCube Creative &nbsp;·&nbsp; {today()}
            </p>
            <p className="proposal-intro">{introText}</p>
          </header>

          {/* Service toggles */}
          <div className="service-selector">
            {services.map(svc => {
              const isActive = activeServices.includes(svc.id)
              return (
                <button
                  key={svc.id}
                  type="button"
                  className={`service-toggle ${isActive ? 'active checked-indicator' : ''}`}
                  onClick={() => dispatch({ type: 'TOGGLE_SERVICE', serviceId: svc.id })}
                >
                  <span
                    className="svc-icon"
                    style={{ background: svc.iconBg, color: svc.iconColor }}
                  >
                    {svc.emoji}
                  </span>
                  {svc.name}
                </button>
              )
            })}
          </div>

          {/* Service sections */}
          <div id="service-sections">
            {services.map(svc =>
              activeServices.includes(svc.id) ? (
                <ServiceSection
                  key={`${svc.id}-${mountKeys[svc.id]}`}
                  svc={svc}
                />
              ) : null
            )}
          </div>
        </div>
      )}

      <BottomBar />
      <EmailModal />
      <VideoLightbox />
    </>
  )
}
