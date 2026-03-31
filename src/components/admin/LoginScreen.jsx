import { useState } from 'react'

const DEFAULT_PW = 'redcube2024'
const STORAGE_KEY = 'rc_admin_auth'

function hashSimple(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0
  return String(h >>> 0)
}

function getStoredHash() {
  return localStorage.getItem(STORAGE_KEY + '_hash') || hashSimple(DEFAULT_PW)
}

export function login(pw) {
  if (hashSimple(pw) === getStoredHash()) {
    sessionStorage.setItem(STORAGE_KEY, '1')
    return true
  }
  return false
}

export function logout() {
  sessionStorage.removeItem(STORAGE_KEY)
}

export function isLoggedIn() {
  return sessionStorage.getItem(STORAGE_KEY) === '1'
}

export function updatePassword(newPw) {
  localStorage.setItem(STORAGE_KEY + '_hash', hashSimple(newPw))
}

export default function LoginScreen({ onLogin }) {
  const [pw, setPw]         = useState('')
  const [error, setError]   = useState(false)
  const [loading, setLoading] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    if (login(pw)) {
      onLogin()
    } else {
      setError(true)
      setLoading(false)
    }
  }

  return (
    <div id="login-screen">
      <div className="login-card">
        <div className="login-logo">
          <img
            src="../assets/logo.png" alt="RedCube Creative"
            style={{ height: 36 }}
            onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'flex' }}
          />
          <div className="logo-fallback" style={{ display: 'none' }}>
            <span className="logo-main">RedCube</span>
            <span className="logo-sub">Creative</span>
          </div>
        </div>

        <h1 className="login-title">Admin Dashboard</h1>
        <p className="login-subtitle">Sign in to manage packages, pricing, and leads.</p>

        {error && <div className="login-error visible">Incorrect password. Please try again.</div>}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              type="password" id="login-password"
              placeholder="Enter admin password"
              value={pw} onChange={e => { setPw(e.target.value); setError(false) }}
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
