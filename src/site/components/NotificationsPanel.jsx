import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../shared/api.js';
import { local } from '../../shared/storage.js';
import { fmtINR } from '../../shared/format.js';
import { IBell } from '../../shared/icons.jsx';

export function NotificationsPanel({ open, setOpen }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [read, setRead] = useState(() => new Set(local.get('notifs', [])));
  const wrap = useRef(null);
  useEffect(() => {
    api('/properties?sort=new&limit=12').then(({ items: props }) => {
      const n = props.filter((p) => p.isNewLaunch).slice(0, 3).map((p) => ({ k: `n${p.id}`, t: `New launch: ${p.title}`, s: `${p.loc} · from ${fmtINR(p.price)}`, to: `/property/${p.id}` }));
      const r = props.filter((p) => p.purpose === 'rent').slice(0, 1).map((p) => ({ k: `r${p.id}`, t: `New rental: ${p.title}`, s: `${fmtINR(p.price)}/month · ${p.loc}`, to: `/property/${p.id}` }));
      setItems([...n, ...r, { k: 'i1', t: 'Market report: Bangalore Q3 2026', s: 'Eeloka Research', to: '/insights?article=1' }]);
    }).catch(() => {});
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const on = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', on); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', on); document.removeEventListener('keydown', esc); };
  }, [open, setOpen]);
  const unread = items.filter((n) => !read.has(n.k)).length;
  const mark = (keys) => { const s = new Set([...read, ...keys]); setRead(s); local.set('notifs', [...s]); };
  return (
    <span ref={wrap} className="bell-wrap">
      <button className="bell-btn" onClick={() => setOpen(!open)} aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} aria-expanded={open} aria-haspopup="true">
        <IBell />{unread > 0 && <span className="bell-dot">{unread}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="notif-panel" role="menu" initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            <div className="np-head"><strong>Notifications</strong><button onClick={() => { mark(items.map((n) => n.k)); setOpen(false); }}>Mark all read</button></div>
            {items.map((n) => (
              <button key={n.k} role="menuitem" className={`np-item${read.has(n.k) ? '' : ' unread'}`} onClick={() => { mark([n.k]); setOpen(false); navigate(n.to); }}>
                <span className="np-t">{n.t}</span><span className="np-s">{n.s}</span>
              </button>
            ))}
            {!items.length && <p className="np-empty">You’re all caught up.</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
