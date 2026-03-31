import { useState, useMemo } from 'react'
import { SAMPLE_LEADS } from '../../data/fallbackData.js'
import { CONFIG, isConfigured } from '../../config.js'

export default function LeadsTab() {
  const [leads]      = useState(SAMPLE_LEADS) // replace with API fetch in production
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    if (!q) return leads
    return leads.filter(l =>
      (l.company || '').toLowerCase().includes(q) ||
      (l.contact_name || '').toLowerCase().includes(q) ||
      (l.contact_email || '').toLowerCase().includes(q) ||
      (l.source || '').toLowerCase().includes(q)
    )
  }, [leads, query])

  function exportCsv() {
    const rows = [
      ['Company', 'Contact Name', 'Email', 'Phone', 'Source', 'Date'],
      ...leads.map(l => [
        l.company, l.contact_name, l.contact_email, l.contact_phone, l.source,
        l.submitted_at ? new Date(l.submitted_at).toLocaleDateString() : '',
      ]),
    ]
    const csv  = rows.map(r => r.map(v => `"${(v || '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = 'redcube-leads.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="panel-header">
        <div>
          <div className="panel-title">Leads</div>
          <div className="panel-subtitle">Intake form submissions from prospective clients.</div>
        </div>
        <button className="btn-secondary" onClick={exportCsv}>⬇ Export CSV</button>
      </div>

      <div className="leads-toolbar">
        <input
          type="search" className="leads-search"
          placeholder="Search leads…"
          value={query} onChange={e => setQuery(e.target.value)}
        />
        <span className="leads-count">{filtered.length} lead{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="leads-table-wrap">
        <table className="leads-table">
          <thead>
            <tr>
              <th>Company</th><th>Contact</th><th>Email</th>
              <th>Phone</th><th>Source</th><th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((lead, i) => {
              const date = lead.submitted_at
                ? new Date(lead.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : '—'
              return (
                <tr key={i}>
                  <td className="lead-company">{lead.company || '—'}</td>
                  <td>{lead.contact_name || '—'}</td>
                  <td className="lead-email"><a href={`mailto:${lead.contact_email}`}>{lead.contact_email || '—'}</a></td>
                  <td><a href={`tel:${(lead.contact_phone || '').replace(/\D/g, '')}`}>{lead.contact_phone || '—'}</a></td>
                  <td><span className="lead-source-badge">{lead.source || '—'}</span></td>
                  <td>{date}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="leads-empty">No leads yet. Submissions will appear here automatically.</div>
        )}
      </div>
    </>
  )
}
