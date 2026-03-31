export function formatMoney(n) {
  return '$' + Number(n || 0).toLocaleString('en-US')
}

export function toEmbedUrl(url) {
  if (!url) return ''
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1`
  const vm = url.match(/vimeo\.com\/(\d+)/)
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1`
  return url
}

/**
 * Calculate running total for a single package card.
 * Returns { monthly: number, onetime: number }
 */
export function calcPackageTotal(svc, pkg, checkedColumnAddons, checkedSharedAddons, selectedPackages) {
  let monthly = 0
  let onetime  = 0

  if (pkg.priceType === 'monthly') monthly += pkg.price
  else                             onetime  += pkg.price

  // Column add-ons for this package
  for (const a of (pkg.columnAddons || [])) {
    if (checkedColumnAddons[a.id]) {
      if (a.priceType === 'monthly') monthly += a.price
      else                           onetime  += a.price
    }
  }

  // Shared add-ons only count when this pkg is the selected one for its service
  if (selectedPackages[svc.id] === pkg.id) {
    for (const a of (svc.sharedAddons || [])) {
      if (checkedSharedAddons[a.id]) {
        if (a.priceType === 'monthly') monthly += a.price
        else                           onetime  += a.price
      }
    }
  }

  return { monthly, onetime }
}

/**
 * Sum totals across all selected packages.
 * Returns { totalMonthly, totalOnetime }
 */
export function calcGrandTotals(services, selectedPackages, checkedColumnAddons, checkedSharedAddons) {
  let totalMonthly = 0
  let totalOnetime  = 0

  for (const svc of services) {
    const pkgId = selectedPackages[svc.id]
    if (!pkgId) continue
    const pkg = svc.packages.find(p => p.id === pkgId)
    if (!pkg) continue
    const t = calcPackageTotal(svc, pkg, checkedColumnAddons, checkedSharedAddons, selectedPackages)
    totalMonthly += t.monthly
    totalOnetime  += t.onetime
  }

  return { totalMonthly, totalOnetime }
}

/**
 * Build a plain-text summary for the email body.
 */
export function buildSummaryText(services, selectedPackages, checkedColumnAddons, checkedSharedAddons, lead) {
  const lines = []
  lines.push(`Proposal for: ${lead.company || 'N/A'}`)
  lines.push(`Contact: ${lead.contact_name || 'N/A'} (${lead.contact_email || 'N/A'})`)
  lines.push('')

  for (const svc of services) {
    const pkgId = selectedPackages[svc.id]
    if (!pkgId) continue
    const pkg = svc.packages.find(p => p.id === pkgId)
    if (!pkg) continue

    lines.push(`[${svc.name}] ${pkg.tier} — ${pkg.name} @ ${formatMoney(pkg.price)}${pkg.priceType === 'monthly' ? '/mo' : ''}`)
    for (const a of (pkg.columnAddons || [])) {
      if (checkedColumnAddons[a.id]) {
        lines.push(`  + ${a.name}: +${formatMoney(a.price)}${a.priceType === 'monthly' ? '/mo' : ''}`)
      }
    }
    for (const a of (svc.sharedAddons || [])) {
      if (checkedSharedAddons[a.id]) {
        lines.push(`  + ${a.name}: +${formatMoney(a.price)}${a.priceType === 'monthly' ? '/mo' : ''}`)
      }
    }
  }

  const { totalMonthly, totalOnetime } = calcGrandTotals(services, selectedPackages, checkedColumnAddons, checkedSharedAddons)
  if (totalMonthly > 0) lines.push(`\nMonthly total: ${formatMoney(totalMonthly)}/mo`)
  if (totalOnetime  > 0) lines.push(`One-time total: ${formatMoney(totalOnetime)}`)

  return lines.join('\n')
}
