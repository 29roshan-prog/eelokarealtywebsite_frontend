import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IX } from '../../shared/icons.jsx';

export default function Drawer({ open, onClose, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="adm-drawer-scrim show" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="adm-drawer open" role="dialog" aria-modal="true" initial={{ x: '110%' }} animate={{ x: 0 }} exit={{ x: '110%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
            <button className="dw-x" onClick={onClose} aria-label="Close"><IX /></button>
            <div className="dw-body">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
