// Where did this visitor come from? First touch, kept for the browser session.
export const TRAFFIC = (() => {
  try { const s = sessionStorage.getItem('eeloka_src'); if (s) return JSON.parse(s); } catch { /* ignore */ }
  const q = new URLSearchParams(location.search);
  const utm = (q.get('utm_source') || q.get('ref') || '').toLowerCase();
  let host = '';
  try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch { /* ignore */ }
  const pick = (t) => (/google|gclid/.test(t) ? 'Google' : /insta/.test(t) ? 'Instagram' : /facebook|fb\b|fbclid/.test(t) ? 'Facebook'
    : /whatsapp|wa\.me/.test(t) ? 'WhatsApp' : /linkedin/.test(t) ? 'LinkedIn' : /(^|\.)x\.com|twitter|t\.co/.test(t) ? 'X' : /youtube/.test(t) ? 'YouTube' : '');
  const source = pick(utm) || (q.get('gclid') ? 'Google' : q.get('fbclid') ? 'Facebook' : '')
    || (host && host !== location.hostname ? pick(host) || 'Referral' : '') || 'Direct';
  const t = { source, utm, referrer: host };
  try { sessionStorage.setItem('eeloka_src', JSON.stringify(t)); } catch { /* ignore */ }
  return t;
})();
export const device = () => (window.innerWidth < 768 ? 'Mobile' : 'Desktop');
export const trackFields = () => ({ source: TRAFFIC.source, utm: TRAFFIC.utm, device: device() });
