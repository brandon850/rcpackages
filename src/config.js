// RedCube Creative — Runtime config
// Values are pulled from .env (VITE_ prefix) with YOUR_ placeholders as fallbacks.

export const CONFIG = {
  api_base_url:                        import.meta.env.VITE_API_BASE_URL                        ?? 'YOUR_SERVER_URL/api',
  emailjs_public_key:                  import.meta.env.VITE_EMAILJS_PUBLIC_KEY                  ?? 'YOUR_EMAILJS_PUBLIC_KEY',
  emailjs_service_id:                  import.meta.env.VITE_EMAILJS_SERVICE_ID                  ?? 'YOUR_SERVICE_ID',
  emailjs_template_id:                 import.meta.env.VITE_EMAILJS_TEMPLATE_ID                 ?? 'YOUR_TEMPLATE_ID',
  emailjs_admin_notify_template_id:    import.meta.env.VITE_EMAILJS_ADMIN_NOTIFY_TEMPLATE_ID    ?? 'YOUR_ADMIN_NOTIFY_TEMPLATE_ID',
  google_script_url:                   import.meta.env.VITE_GOOGLE_SCRIPT_URL                   ?? 'YOUR_GOOGLE_SCRIPT_URL',
  clickup_api_token:                   import.meta.env.VITE_CLICKUP_API_TOKEN                   ?? 'YOUR_CLICKUP_API_TOKEN',
  clickup_list_id:                     import.meta.env.VITE_CLICKUP_LIST_ID                     ?? 'YOUR_CLICKUP_LIST_ID',

  // Defaults overridden by /api/config response
  admin_email: 'hello@redcube.co',
  admin_phone: '(678) 877-0609',
}

export function isConfigured(key) {
  return !String(CONFIG[key] ?? '').startsWith('YOUR_')
}
