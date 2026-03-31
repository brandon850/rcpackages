import PackageCard from './PackageCard.jsx'
import SharedAddonsPanel from './SharedAddonsPanel.jsx'

export default function ServiceSection({ svc, mountKey }) {
  return (
    <div className="service-section" key={mountKey}>
      <div className="service-section-header">
        <div
          className="service-section-icon"
          style={{ background: svc.iconBg, color: svc.iconColor }}
        >
          {svc.emoji}
        </div>
        <div>
          <div className="service-section-title">{svc.name}</div>
          <div className="service-section-subtitle">
            {svc.packages.some(p => p.priceType === 'monthly')
              ? 'Monthly subscription · website build included'
              : 'One-time project fee · no recurring costs'}
          </div>
        </div>
      </div>

      <div className="packages-grid">
        {svc.packages.map(pkg => (
          <PackageCard key={pkg.id} svc={svc} pkg={pkg} />
        ))}
      </div>

      <SharedAddonsPanel svc={svc} />
    </div>
  )
}
