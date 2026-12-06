import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../../shared/api.js';
import { IX } from '../../shared/icons.jsx';

export default function CompareTray() {
  const { compare, setCompare, toggleCompare } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [names, setNames] = useState({});
  useEffect(() => {
    const missing = compare.filter((id) => !names[id]);
    if (!missing.length) return;
    api('/properties/batch', { method: 'POST', body: { ids: missing } }).then(({ items }) => setNames((n) => ({ ...n, ...Object.fromEntries(items.map((p) => [p.id, p.title])) }))).catch(() => {});
  }, [compare]);
  const show = compare.length > 0 && pathname !== '/compare';
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="cmp-tray show" initial={{ y: 120, x: '-50%' }} animate={{ y: 0, x: '-50%' }} exit={{ y: 140, x: '-50%' }} transition={{ type: 'spring', damping: 26 }} aria-live="polite">
          <div className="tray-thumbs">
            {compare.map((id) => (
              <span className="tray-item" key={id}>{(names[id] || 'Property').split(' ').slice(0, 2).join(' ')}
                <button onClick={() => toggleCompare(id)} aria-label={`Remove ${names[id] || 'property'} from compare`}><IX /></button></span>
            ))}
          </div>
          <div className="tray-actions">
            <button className="tray-clear" onClick={() => setCompare([])}>Clear</button>
            <button className="tray-go" onClick={() => navigate('/compare')}>Compare {compare.length}</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
