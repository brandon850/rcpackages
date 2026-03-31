// RedCube Creative — Proposal Builder Configuration
// Update these values with your real credentials before deploying.

const CONFIG = {
  api_base_url: "YOUR_SERVER_URL/api",

  // EmailJS — https://www.emailjs.com/
  emailjs_public_key: "YOUR_EMAILJS_PUBLIC_KEY",
  emailjs_service_id: "YOUR_SERVICE_ID",
  emailjs_template_id: "YOUR_TEMPLATE_ID",         // proposal selections email
  emailjs_admin_notify_template_id: "YOUR_ADMIN_NOTIFY_TEMPLATE_ID", // lead intake notification

  // Google Apps Script Web App URL (appends row to "RedCube Leads" sheet)
  google_script_url: "YOUR_GOOGLE_SCRIPT_URL",

  // ClickUp integration (Phase 2 — wire up when ready)
  clickup_api_token: "YOUR_CLICKUP_API_TOKEN",
  clickup_list_id: "YOUR_CLICKUP_LIST_ID",

  // Default admin contact (overridden by /api/config response)
  admin_email: "hello@redcube.co",
  admin_phone: "(678) 877-0609",

  // Set to true to disable live API calls and use fallback data only (dev mode)
  use_fallback_only: false,
};
