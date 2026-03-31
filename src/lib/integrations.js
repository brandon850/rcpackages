import { CONFIG, isConfigured } from '../config.js'

export async function submitToGoogleSheet(data) {
  if (!isConfigured('google_script_url')) return
  const res = await fetch(CONFIG.google_script_url, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  })
  if (!res.ok) throw new Error('Google Sheet POST failed')
}

export async function submitLeadToApi(data) {
  if (!isConfigured('api_base_url')) return
  const res = await fetch(CONFIG.api_base_url + '/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('API lead POST failed')
}

export async function saveSelectionsToApi(payload) {
  if (!isConfigured('api_base_url')) return
  await fetch(CONFIG.api_base_url + '/selections', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

/**
 * ClickUp integration placeholder.
 * Wire up VITE_CLICKUP_API_TOKEN + VITE_CLICKUP_LIST_ID to activate.
 */
export async function createClickUpTask(leadData) {
  if (!isConfigured('clickup_api_token') || !isConfigured('clickup_list_id')) return
  await fetch(`https://api.clickup.com/api/v2/list/${CONFIG.clickup_list_id}/task`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: CONFIG.clickup_api_token,
    },
    body: JSON.stringify({
      name: `New Lead: ${leadData.company}`,
      description: [
        `Company: ${leadData.company}`,
        `Contact: ${leadData.contact_name}`,
        `Email: ${leadData.contact_email}`,
        `Phone: ${leadData.contact_phone}`,
        `Source: ${leadData.source}`,
        `Website: ${leadData.website || 'N/A'}`,
        `Address: ${leadData.address || 'N/A'}`,
        `Submitted: ${leadData.submitted_at}`,
      ].join('\n'),
      status: 'Open',
    }),
  })
}
