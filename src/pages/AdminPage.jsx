import { useState } from 'react'
import { isLoggedIn } from '../components/admin/LoginScreen.jsx'
import LoginScreen    from '../components/admin/LoginScreen.jsx'
import AdminApp       from '../components/admin/AdminApp.jsx'

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())

  return loggedIn
    ? <AdminApp onLogout={() => setLoggedIn(false)} />
    : <LoginScreen onLogin={() => setLoggedIn(true)} />
}
