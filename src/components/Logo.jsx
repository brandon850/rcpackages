export default function Logo({ size = 36 }) {
  return (
    <div className="header-logo">
      <img
        src="./assets/logo.png"
        alt="RedCube Creative"
        style={{ height: size }}
        onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'flex' }}
      />
      <div className="logo-fallback" style={{ display: 'none' }}>
        <span className="logo-main">RedCube</span>
        <span className="logo-sub">Creative</span>
      </div>
    </div>
  )
}
