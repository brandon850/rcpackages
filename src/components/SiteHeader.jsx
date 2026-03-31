import Logo from './Logo.jsx'
import { CONFIG } from '../config.js'

export default function SiteHeader({ adminEmail, adminPhone }) {
  const email = adminEmail || CONFIG.admin_email
  const phone = adminPhone || CONFIG.admin_phone

  return (
    <header id="site-header">
      <a className="header-logo" href="#" aria-label="RedCube Creative">
        <Logo size={36} />
      </a>
      <div className="header-contact">
        <a href={`mailto:${email}`}>{email}</a>
        &nbsp;·&nbsp;
        <a href={`tel:${phone.replace(/\D/g, '')}`}>{phone}</a>
      </div>
    </header>
  )
}
