import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IChevron, ICheck } from './icons.jsx';

/** A styled dropdown that replaces the browser’s <select>.
 *  options: array of strings or { value, label }. */
export default function RichSelect({ value, onChange, options, id, className = '', label, block = false, placeholder = 'Select…', invalid = false, disabled = false }) {
  const opts = options.map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) }));
  const autoId = useId();
  const btnId = id || `rs-${autoId}`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(null);
  const btn = useRef(null), list = useRef(null), typed = useRef({ s: '', t: 0 });
  const selIndex = opts.findIndex((o) => String(o.value) === String(value));
  const current = opts[selIndex];

  const place = () => {
    const b = btn.current;
    if (!b) return;
    const r = b.getBoundingClientRect(), vh = window.innerHeight, vw = window.innerWidth;
    const want = Math.min(320, opts.length * 42 + 12);
    const below = vh - r.bottom - 12 >= want || vh - r.bottom > r.top;
    const maxH = Math.max(140, Math.min(320, below ? vh - r.bottom - 16 : r.top - 16));
    const width = Math.max(r.width, 170);
    setPos({ left: Math.max(8, Math.min(r.left, vw - width - 8)), top: below ? r.bottom + 6 : undefined, bottom: below ? undefined : vh - r.top + 6, minWidth: width, maxHeight: maxH, up: !below });
  };
  useLayoutEffect(() => { if (open) place(); }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (!btn.current?.contains(e.target) && !list.current?.contains(e.target)) setOpen(false); };
    const onMove = () => place();
    document.addEventListener('mousedown', onDoc);
    window.addEventListener('resize', onMove);
    window.addEventListener('scroll', onMove, true);
    return () => { document.removeEventListener('mousedown', onDoc); window.removeEventListener('resize', onMove); window.removeEventListener('scroll', onMove, true); };
  }, [open]);
  useEffect(() => {
    if (!open || !list.current) return;
    const el = list.current.querySelector(`[data-i="${active}"]`);
    if (el) { const t = el.offsetTop - 6, b = el.offsetTop + el.offsetHeight + 6, L = list.current; if (t < L.scrollTop) L.scrollTop = t; else if (b > L.scrollTop + L.clientHeight) L.scrollTop = b - L.clientHeight; }
  }, [active, open]);

  const choose = (i) => { setOpen(false); btn.current?.focus(); if (opts[i] && String(opts[i].value) !== String(value)) onChange(opts[i].value); };
  const show = () => { setActive(selIndex >= 0 ? selIndex : 0); setOpen(true); };
  const onKey = (e) => {
    if (!open) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(); } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(opts.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(opts.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === 'Tab') setOpen(false);
    else if (e.key.length === 1) {
      const T = typed.current; clearTimeout(T.t); T.s += e.key.toLowerCase(); T.t = setTimeout(() => { T.s = ''; }, 600);
      const m = opts.findIndex((o) => o.label.toLowerCase().startsWith(T.s)); if (m >= 0) setActive(m);
    }
  };

  return (
    <span className={`rs${block ? ' block' : ''}`}>
      <button ref={btn} id={btnId} type="button" disabled={disabled} className={`rs-btn ${className}${open ? ' open' : ''}${invalid ? ' invalid' : ''}`}
        aria-haspopup="listbox" aria-expanded={open} aria-label={label} aria-controls={open ? `${btnId}-list` : undefined}
        aria-activedescendant={open ? `${btnId}-o${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKey}>
        <span className="rs-val">{current ? current.label : placeholder}</span><IChevron className="rs-chev" />
      </button>
      {open && pos && createPortal(
        <div ref={list} id={`${btnId}-list`} role="listbox" className={`rs-pop${pos.up ? ' up' : ''}`}
          style={{ left: pos.left, top: pos.top, bottom: pos.bottom, minWidth: pos.minWidth, maxHeight: pos.maxHeight }}>
          {opts.map((o, i) => (
            <div key={String(o.value)} id={`${btnId}-o${i}`} data-i={i} role="option" aria-selected={i === selIndex}
              className={`rs-opt${i === active ? ' act' : ''}`} onMouseDown={(e) => e.preventDefault()} onMouseMove={() => setActive(i)} onClick={() => choose(i)}>
              <span>{o.label}</span>{i === selIndex && <ICheck className="rs-tick" size={14} />}
            </div>
          ))}
        </div>, document.body)}
    </span>
  );
}
