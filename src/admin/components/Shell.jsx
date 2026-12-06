import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAdmin, chName } from '../context.jsx';
import RichSelect from '../../shared/RichSelect.jsx';
import { ago, initials } from '../../shared/format.js';
import { IBell, ISearch, IExternal } from '../../shared/icons.jsx';

const AI = {
  dash: <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
  approvals: <><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>,
  props: <path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" />,
  leads: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  sources: <><path d="M21.21 15.89A10 10 0 1 1 8 2.83" /><path d="M22 12A10 10 0 0 0 12 2v10z" /></>,
  listers: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2.5" /><path d="M15 9h3M15 13h3M5.5 16.5c.6-1.6 2-2.5 3.5-2.5s2.9.9 3.5 2.5" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3.17 14H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 10 3.17V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 2.82 1.17l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 20.83 10H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>,
};
export const Ico = ({ n, s = 18 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{AI[n]}</svg>;
export const PAGES = [['dash', '/', 'Dashboard', 'Today at a glance'], ['approvals', '/approvals', 'Approvals', 'Review listings before they go live'], ['props', '/properties', 'Properties', 'Every listing and its status'],
  ['leads', '/leads', 'Leads', 'Enquiries, visits, calls and chats'], ['sources', '/sources', 'Lead sources', 'Where your leads come from'], ['listers', '/listers', 'Listers', 'Owners, agents and builders who list with you'], ['settings', '/settings', 'Settings', 'Contact number, team and data']];

export default function Shell({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout, range, setRange, q, setQ, alerts } = useAdmin();
  const [nav, setNav] = useState(false);
  const [bell, setBell] = useState(false);
  const bellRef = useRef(null);
  const page = PAGES.find((p) => (p[1] === '/' ? pathname === '/' : pathname.startsWith(p[1]))) || PAGES[0];
  useEffect(() => { setNav(false); setBell(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { document.title = `${page[2]} — Eeloka Admin`; }, [page]);
  useEffect(() => {
    if (!bell) return undefined;
    const on = (e) => { if (!bellRef.current?.contains(e.target)) setBell(false); };
    document.addEventListener('mousedown', on); return () => document.removeEventListener('mousedown', on);
  }, [bell]);
  useTooltip();
  const badges = { approvals: alerts.pending, leads: alerts.newLeadCount };
  const bellCount = alerts.pending + (alerts.newLeads?.length || 0);
  return (
    <div className={`adm${nav ? ' nav-open' : ''}`}>
      <aside className="adm-side">
        <NavLink to="/" className="adm-brand" aria-label="Dashboard"><img src="/logo.png" alt="Eeloka Realty" /><span>Admin</span></NavLink>
        <nav className="adm-nav" aria-label="Admin">
          {PAGES.map(([k, to, l]) => (
            <NavLink key={k} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>
              {({ isActive }) => <>{isActive && <motion.span layoutId="adm-nav-pill" className="adm-nav-pill" transition={{ type: 'spring', damping: 28, stiffness: 320 }} />}<Ico n={k} /><span>{l}</span>{badges[k] > 0 && <em>{badges[k]}</em>}</>}
            </NavLink>
          ))}
        </nav>
        <div className="adm-side-foot">
          <div className="adm-mode"><i className="dot ok" /> Connected to MongoDB</div>
          <a className="adm-site" href="/" target="_blank" rel="noopener"><IExternal /> View website</a>
          <button className="adm-site ghost" onClick={() => logout('Signed out')}>Sign out</button>
        </div>
      </aside>
      <div className="adm-scrim" onClick={() => setNav(false)} />
      <main className="adm-main">
        <header className="adm-top">
          <button className="adm-burger" onClick={() => setNav(!nav)} aria-label="Menu" aria-expanded={nav}><span /><span /><span /></button>
          <div className="adm-title"><h1>{page[2]}</h1><p>{page[3]}</p></div>
          <div className="adm-tools">
            <form className="adm-search" onSubmit={(e) => { e.preventDefault(); if (page[0] === 'dash' || page[0] === 'settings') navigate('/leads'); }}>
              <ISearch /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search leads, properties, people…" aria-label="Search admin" />
            </form>
            <RichSelect id="adm-range" className="adm-range" label="Date range" value={range} onChange={setRange} options={[{ value: 7, label: 'Last 7 days' }, { value: 30, label: 'Last 30 days' }, { value: 90, label: 'Last 90 days' }, { value: 9999, label: 'All time' }]} />
            <div ref={bellRef} style={{ position: 'relative' }}>
              <button className="adm-bell" onClick={() => setBell(!bell)} aria-label={`Alerts${bellCount ? `, ${bellCount}` : ''}`} aria-expanded={bell}><IBell size={19} />{bellCount > 0 && <span>{bellCount}</span>}</button>
              <AnimatePresence>{bell && (
                <motion.div className="adm-bell-panel" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                  <div className="np-head"><strong>Needs attention</strong></div>
                  {alerts.pending > 0 && <button className="np-item unread" onClick={() => navigate('/approvals')}><span className="np-t">{alerts.pending} listing{alerts.pending > 1 ? 's' : ''} waiting for approval</span><span className="np-s">Oldest submitted {ago(alerts.oldestPending)}</span></button>}
                  {alerts.reports > 0 && <button className="np-item unread" onClick={() => navigate('/properties')}><span className="np-t">{alerts.reports} listing report{alerts.reports > 1 ? 's' : ''} to review</span><span className="np-s">Open the property to see reports</span></button>}
                  {(alerts.newLeads || []).map((l) => <button key={l._id} className="np-item unread" onClick={() => navigate(`/leads?open=${l._id}`)}><span className="np-t">New {chName(l.kind).toLowerCase()}: {l.name || 'Anonymous visitor'}</span><span className="np-s">{l.propertyTitle || 'General'} · {ago(l.createdAt)}</span></button>)}
                  {!alerts.pending && !alerts.reports && !(alerts.newLeads || []).length && <p className="np-empty">You’re all caught up.</p>}
                </motion.div>)}</AnimatePresence>
            </div>
            <div className="adm-avatar" title={user?.email}>{initials(user?.name || 'EA')}</div>
          </div>
        </header>
        <motion.div key={pathname} className="adm-body" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>{children}</motion.div>
      </main>
      <div className="adm-tip" id="adm-tip" role="tooltip" />
    </div>
  );
}

function useTooltip() {
  useEffect(() => {
    const tip = () => document.getElementById('adm-tip');
    const move = (e) => {
      const t = e.target.closest?.('[data-tip]'), el = tip();
      if (!el) return;
      if (!t) { el.classList.remove('show'); return; }
      el.textContent = t.dataset.tip; el.classList.add('show');
      const r = el.getBoundingClientRect();
      let x = e.clientX + 14, y = e.clientY - r.height - 12;
      if (x + r.width > window.innerWidth - 8) x = e.clientX - r.width - 14;
      if (y < 8) y = e.clientY + 16;
      el.style.transform = `translate(${x}px,${y}px)`;
    };
    const focus = (e) => { const t = e.target.closest?.('[data-tip]'), el = tip(); if (!t || !el) return; el.textContent = t.dataset.tip; el.classList.add('show'); const b = t.getBoundingClientRect(); el.style.transform = `translate(${b.left}px,${Math.max(8, b.top - 40)}px)`; };
    const blur = () => tip()?.classList.remove('show');
    document.addEventListener('pointermove', move); document.addEventListener('focusin', focus); document.addEventListener('focusout', blur);
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('focusin', focus); document.removeEventListener('focusout', blur); };
  }, []);
}
