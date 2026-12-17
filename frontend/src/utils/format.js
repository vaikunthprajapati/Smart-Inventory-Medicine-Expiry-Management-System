export const WARN_DAYS = Number(import.meta.env.VITE_EXPIRY_WARN_DAYS) || 30;
export function daysLeft(dateStr) {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((new Date(dateStr + 'T00:00:00') - t) / 864e5);
}
export function expiryState(dateStr) {
  const n = daysLeft(dateStr);
  return n < 0 ? 'expired' : n <= WARN_DAYS ? 'soon' : 'ok';
}
export const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmtDate = (s) => new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export function expiryLabel(dateStr) {
  const n = daysLeft(dateStr);
  if (n < 0) return `Expired ${-n}d ago`;
  if (n === 0) return 'Expires today';
  return `${n}d left`;
}
