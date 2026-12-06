import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../shared/api.js';
import { local } from '../shared/storage.js';
import { useToast } from '../shared/Toast.jsx';

const Ctx = createContext(null);
export const useAdmin = () => useContext(Ctx);

export const LEAD_ST = [['new', 'New'], ['contacted', 'Contacted'], ['visit', 'Site visit'], ['negotiation', 'Negotiation'], ['won', 'Won'], ['lost', 'Lost']];
export const CHANNELS = [['enquiry', 'Enquiry form'], ['viewing', 'Site visit request'], ['whatsapp', 'WhatsApp chat'], ['call', 'Call button'], ['signup', 'Account sign-up'], ['manual', 'Added by team']];
export const CH_COLOR = { enquiry: 'var(--c1)', viewing: 'var(--c2)', whatsapp: 'var(--c3)', call: 'var(--c4)', signup: 'var(--c5)', manual: 'var(--c6)' };
export const SOURCES = ['Google', 'Instagram', 'Direct', 'WhatsApp', 'Facebook', 'Referral', 'LinkedIn', 'X', 'YouTube', 'Walk-in', 'Phone call', 'Referral partner'];
export const SUB_ST = { pending: ['Pending review', 'amber'], changes: ['Changes requested', 'blue'], approved: ['Live', 'green'], rejected: ['Rejected', 'red'] };
export const PROP_ST = { live: ['Live', 'green'], pending: ['Pending review', 'amber'], changes: ['Changes requested', 'blue'], paused: ['Paused', 'gray'], sold: ['Sold / Rented', 'violet'], rejected: ['Rejected', 'red'] };
export const chName = (k) => (CHANNELS.find((c) => c[0] === k) || [, 'Other'])[1];
export const stName = (k) => (LEAD_ST.find((c) => c[0] === k) || [, 'New'])[1];
export const lsColor = (s) => ({ new: 'amber', contacted: 'blue', visit: 'violet', negotiation: 'teal', won: 'green', lost: 'gray' })[s] || 'gray';
export const Pill = ({ s }) => <span className={`st-pill st-${s[1]}`}><i />{s[0]}</span>;

export function AdminProvider({ children }) {
  const toast = useToast();
  const [token, setToken] = useState(() => local.get('admin_token', null));
  const [user, setUser] = useState(() => local.get('admin_user', null));
  const [range, setRange] = useState(30);
  const [q, setQ] = useState('');
  const [alerts, setAlerts] = useState({ pending: 0, newLeads: [], newLeadCount: 0, reports: 0 });
  const [settings, setSettings] = useState(null);
  const [tick, setTick] = useState(0); // bump to refetch pages after a change

  useEffect(() => { local.set('admin_token', token); local.set('admin_user', user); }, [token, user]);
  const logout = useCallback((msg) => { setToken(null); setUser(null); if (msg) toast(msg); }, [toast]);
  const call = useCallback(async (path, opts = {}) => {
    try { return await api(`/admin${path}`, { ...opts, token }); }
    catch (e) { if (e.status === 401) logout('Your session expired — sign in again'); throw e; }
  }, [token, logout]);
  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!token) return undefined;
    const load = () => call('/alerts').then(setAlerts).catch(() => {});
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [token, tick, call]);
  useEffect(() => { if (token) call('/settings').then((r) => setSettings(r.settings)).catch(() => {}); }, [token, call]);

  const exportCsv = useCallback(async (kind) => {
    try {
      const res = await fetch(`${(import.meta.env && import.meta.env.VITE_API_URL) || ''}/api/admin/export/${kind}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `eeloka-${kind}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast(`Downloaded ${kind} CSV`);
    } catch { toast('Couldn’t export — check the server is running'); }
  }, [token, toast]);

  const value = useMemo(() => ({ token, setToken, user, setUser, logout, call, range, setRange, q, setQ, alerts, settings, setSettings, tick, refresh, toast, exportCsv }),
    [token, user, logout, call, range, q, alerts, settings, tick, refresh, toast, exportCsv]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
