import { createContext, useContext, useReducer, useMemo } from 'react'
import { calcPackageTotal, calcGrandTotals } from '../lib/pricing.js'
import { FALLBACK_DATA } from '../data/fallbackData.js'

// ── Initial state ──────────────────────────────────────────────────────────────
const initialState = {
  phase: 'intake',          // 'intake' | 'fading' | 'proposal'
  services: [],
  appConfig: {},
  dataLoaded: false,
  lead: { company: '', website: '', contact_name: '', contact_email: '', contact_phone: '', address: '', source: '' },
  activeServices: [],        // array of service IDs currently visible
  selectedPackages: {},      // { [svcId]: pkgId | null }
  checkedColumnAddons: {},   // { [addonId]: true }
  checkedSharedAddons: {},   // { [addonId]: true }
  emailModalOpen: false,
  emailModalPhase: 'form',   // 'form' | 'success'
  lightboxUrl: null,
}

// ── Reducer ────────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {

    case 'DATA_LOADED':
      return { ...state, services: action.services, appConfig: action.appConfig, dataLoaded: true }

    case 'INTAKE_SUBMITTED':
      return { ...state, lead: action.lead, phase: 'fading' }

    case 'REVEAL_PROPOSAL':
      return { ...state, phase: 'proposal' }

    case 'TOGGLE_SERVICE': {
      const { serviceId } = action
      const active = state.activeServices.includes(serviceId)
        ? state.activeServices.filter(id => id !== serviceId)
        : [...state.activeServices, serviceId]
      return { ...state, activeServices: active }
    }

    case 'SELECT_PACKAGE': {
      const { serviceId, packageId } = action
      const current = state.selectedPackages[serviceId]
      return {
        ...state,
        selectedPackages: {
          ...state.selectedPackages,
          [serviceId]: current === packageId ? null : packageId,
        },
      }
    }

    case 'TOGGLE_COLUMN_ADDON': {
      const next = { ...state.checkedColumnAddons }
      if (action.checked) next[action.addonId] = true
      else delete next[action.addonId]
      return { ...state, checkedColumnAddons: next }
    }

    case 'TOGGLE_SHARED_ADDON': {
      const next = { ...state.checkedSharedAddons }
      if (action.checked) next[action.addonId] = true
      else delete next[action.addonId]
      return { ...state, checkedSharedAddons: next }
    }

    case 'OPEN_EMAIL_MODAL':
      return { ...state, emailModalOpen: true, emailModalPhase: 'form' }
    case 'CLOSE_EMAIL_MODAL':
      return { ...state, emailModalOpen: false }
    case 'EMAIL_SENT':
      return { ...state, emailModalPhase: 'success' }

    case 'OPEN_LIGHTBOX':
      return { ...state, lightboxUrl: action.url }
    case 'CLOSE_LIGHTBOX':
      return { ...state, lightboxUrl: null }

    default:
      return state
  }
}

// ── Context ────────────────────────────────────────────────────────────────────
const ProposalContext = createContext(null)

export function ProposalProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const { totalMonthly, totalOnetime } = useMemo(
    () => calcGrandTotals(state.services, state.selectedPackages, state.checkedColumnAddons, state.checkedSharedAddons),
    [state.services, state.selectedPackages, state.checkedColumnAddons, state.checkedSharedAddons]
  )

  const hasAnySelection = useMemo(
    () => Object.values(state.selectedPackages).some(Boolean),
    [state.selectedPackages]
  )

  const getPkgTotal = useMemo(() => (svcId, pkgId) => {
    const svc = state.services.find(s => s.id === svcId)
    const pkg = svc?.packages.find(p => p.id === pkgId)
    if (!svc || !pkg) return { monthly: 0, onetime: 0 }
    return calcPackageTotal(svc, pkg, state.checkedColumnAddons, state.checkedSharedAddons, state.selectedPackages)
  }, [state.services, state.checkedColumnAddons, state.checkedSharedAddons, state.selectedPackages])

  const value = { state, dispatch, totalMonthly, totalOnetime, hasAnySelection, getPkgTotal }

  return <ProposalContext.Provider value={value}>{children}</ProposalContext.Provider>
}

export function useProposal() {
  const ctx = useContext(ProposalContext)
  if (!ctx) throw new Error('useProposal must be used inside <ProposalProvider>')
  return ctx
}
