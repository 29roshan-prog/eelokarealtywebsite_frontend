export function fmtINR(n) {
  n = Number(n) || 0;
  if (n >= 1e7) return `₹${+(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${+(n / 1e5).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}
export const priceText = (p) => fmtINR(p.price);
export const priceFull = (p) => fmtINR(p.price) + (p.purpose === 'rent' ? '/month' : '');
export const ppsf = (p) => (p.purpose === 'sale' && p.area ? Math.round(p.price / p.area) : null);
export const areaText = (p) => (p.area ? `${Number(p.area).toLocaleString('en-IN')} sq ft` : '');
export const digits = (v) => String(v || '').replace(/\D/g, '');
export const initials = (n) => String(n || '?').split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';
export const when = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export function ago(t) {
  const s = (Date.now() - new Date(t).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return when(t);
}
export const waLink = (phone, text) => {
  const d = digits(phone);
  return `https://wa.me/${d.length === 10 ? `91${d}` : d}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
};
export const mapsQuery = (p) => encodeURIComponent(`${p.title}, ${p.loc || p.locality}`);
export const mapsView = (p) => `https://www.google.com/maps/search/?api=1&query=${mapsQuery(p)}`;
export const mapsDir = (p) => `https://www.google.com/maps/dir/?api=1&destination=${p.location ? `${p.location.lat},${p.location.lng}` : mapsQuery(p)}`;
export const isEmail = (v) => /^\S+@\S+\.\S+$/.test(String(v || ''));
