import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../../shared/api.js';
import { local } from '../../shared/storage.js';
import { trackFields } from '../../shared/track.js';
import { useToast } from '../../shared/Toast.jsx';

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }) {
  const toast = useToast();
  const [token, setToken] = useState(() => local.get('token', null));
  const [user, setUser] = useState(() => local.get('user', null));
  const [saved, setSaved] = useState(() => local.get('saved', []));
  const [compare, setCompare] = useState(() => local.get('compare', []));
  const [myListings, setMyListings] = useState(() => local.get('listings', []));
  const [enquiries, setEnquiries] = useState(() => local.get('enquiries', []));
  const [searches, setSearches] = useState(() => local.get('searches', []));
  const [whatsapp, setWhatsapp] = useState('919591188666');

  useEffect(() => local.set('saved', saved), [saved]);
  useEffect(() => local.set('compare', compare), [compare]);
  useEffect(() => local.set('listings', myListings), [myListings]);
  useEffect(() => local.set('enquiries', enquiries), [enquiries]);
  useEffect(() => local.set('searches', searches), [searches]);
  useEffect(() => { local.set('token', token); local.set('user', user); }, [token, user]);

  useEffect(() => { api('/settings/public').then((s) => s.whatsapp && setWhatsapp(s.whatsapp)).catch(() => {}); }, []);

  // Keep the signed-in user fresh and merge saved properties across devices.
  useEffect(() => {
    if (!token) return;
    api('/auth/me', { token }).then(({ user: u }) => {
      setUser(u);
      setSaved((cur) => {
        const merged = [...new Set([...(u.saved || []).map(String), ...cur])];
        if (merged.length !== (u.saved || []).length) api('/auth/saved', { method: 'PUT', token, body: { saved: merged } }).catch(() => {});
        return merged;
      });
    }).catch((e) => { if (e.status === 401) { setToken(null); setUser(null); } });
  }, [token]);

  const signIn = useCallback((t, u) => { setToken(t); setUser(u); }, []);
  const signOut = useCallback(() => { setToken(null); setUser(null); toast('Signed out'); }, [toast]);

  const toggleSave = useCallback((id) => {
    id = String(id);
    setSaved((cur) => {
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      toast(cur.includes(id) ? 'Removed from saved' : 'Saved — find it under My Account');
      if (token) api('/auth/saved', { method: 'PUT', token, body: { saved: next } }).catch(() => {});
      return next;
    });
  }, [token, toast]);

  const toggleCompare = useCallback((id) => {
    id = String(id);
    setCompare((cur) => {
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      if (cur.length >= 3) { toast('You can compare up to 3 properties — remove one first'); return cur; }
      toast('Added to compare');
      return [...cur, id];
    });
  }, [toast]);

  const openWhatsApp = useCallback((text) => {
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }, [whatsapp]);

  const logLead = useCallback((kind, extra = {}) => api('/leads', { method: 'POST', body: { kind, ...trackFields(), ...extra } }), []);

  const value = useMemo(() => ({
    token, user, setUser, signIn, signOut, saved, toggleSave, compare, setCompare, toggleCompare,
    myListings, setMyListings, enquiries, setEnquiries, searches, setSearches, whatsapp, openWhatsApp, logLead, toast,
  }), [token, user, signIn, signOut, saved, toggleSave, compare, toggleCompare, myListings, enquiries, searches, whatsapp, openWhatsApp, logLead, toast]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
