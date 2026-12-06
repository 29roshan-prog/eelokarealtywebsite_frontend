import { useEffect, useRef } from 'react';
import { MW, MH, xy, mapBase } from './mapbase.js';
import { fmtINR } from './format.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function pinPrice(p) {
  const [x, y] = xy(p.location.lat, p.location.lng);
  const t = fmtINR(p.price), w = t.length * 7.2 + 18;
  return `<g class="gm-pp" data-id="${esc(p.id)}" data-fixed data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" tabindex="0" role="button" aria-label="${esc(p.title)} ${esc(t)}"><title>${esc(p.title)} · ${esc(p.loc)}</title><rect x="${-w / 2}" y="-34" width="${w}" height="24" rx="12"/><path d="M-6 -11 L0 -3 L6 -11z"/><text x="0" y="-17.5">${esc(t)}</text></g>`;
}

/** Interactive map with price pins. Drag to pan, buttons or Ctrl+scroll to zoom. */
export default function VectorMap({ properties, onPick, center = [12.99, 77.65], zoom = 1.35 }) {
  const host = useRef(null);
  const pick = useRef(onPick);
  pick.current = onPick;
  useEffect(() => {
    const el = host.current;
    const B = mapBase();
    const pins = properties.filter((p) => p.location && p.location.lat).map(pinPrice).join('');
    el.innerHTML = `<div class="gmap" tabindex="0" aria-label="Map of results. Drag to move; use the plus and minus buttons to zoom.">
      <svg class="gm-svg" xmlns="http://www.w3.org/2000/svg">${B.base}<g class="gm-labels">${B.labels}</g><g class="gm-pins">${pins}</g></svg>
      <div class="gm-zoom"><button aria-label="Zoom in" data-z="1">+</button><button aria-label="Zoom out" data-z="-1">−</button></div>
      <button class="gm-full" aria-label="Toggle full screen map"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg></button>
      <div class="gm-type" role="group" aria-label="Map type"><button class="on" data-t="map" aria-pressed="true">Map</button><button data-t="sat" aria-pressed="false">Satellite</button></div>
      <button class="gm-recenter" aria-label="Re-centre map"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8"/></svg></button>
      <div class="gm-hint">Use Ctrl + scroll to zoom the map</div>
      <div class="gm-attrib">Illustrative map · <a href="https://www.google.com/maps/search/?api=1&query=Bangalore" target="_blank" rel="noopener">Open in Google Maps</a></div></div>`;
    const g = el.querySelector('.gmap'), svg = g.querySelector('svg'), fixed = [...svg.querySelectorAll('[data-fixed]')];
    const c = xy(center[0], center[1]);
    const st = { cx: c[0], cy: c[1], z: zoom, home: [c[0], c[1], zoom] };
    let raf = 0;
    function apply() {
      const W = g.clientWidth || 600, H = g.clientHeight || 400, w = MW / st.z, h = (w * H) / W, s = w / W;
      st.cx = Math.max(0, Math.min(MW, st.cx)); st.cy = Math.max(0, Math.min(MH, st.cy));
      svg.setAttribute('viewBox', `${(st.cx - w / 2).toFixed(2)} ${(st.cy - h / 2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
      g.dataset.zl = st.z < 2 ? 1 : st.z < 4.5 ? 2 : 3;
      fixed.forEach((f) => { f.setAttribute('transform', `translate(${f.dataset.x} ${f.dataset.y}) scale(${s.toFixed(4)})`); if (f.dataset.min) f.style.display = st.z >= +f.dataset.min ? '' : 'none'; });
    }
    function zoomTo(z, px, py) {
      const W = g.clientWidth, H = g.clientHeight, nz = Math.max(0.9, Math.min(16, z));
      if (px != null) { const s = MW / st.z / W, mx = st.cx + (px - W / 2) * s, my = st.cy + (py - H / 2) * s, ns = MW / nz / W; st.cx = mx - (px - W / 2) * ns; st.cy = my - (py - H / 2) * ns; }
      const from = st.z, t0 = performance.now();
      cancelAnimationFrame(raf);
      const step = (t) => { const k = Math.min(1, (t - t0) / 220), e = 1 - (1 - k) ** 3; st.z = from + (nz - from) * e; apply(); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    g.querySelectorAll('.gm-zoom button').forEach((b) => { b.onclick = () => zoomTo(st.z * (b.dataset.z > 0 ? 1.7 : 1 / 1.7)); });
    g.querySelector('.gm-recenter').onclick = () => { [st.cx, st.cy] = st.home; zoomTo(st.home[2]); };
    g.querySelectorAll('.gm-type button').forEach((b) => { b.onclick = () => { g.classList.toggle('sat', b.dataset.t === 'sat'); g.querySelectorAll('.gm-type button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); }; });
    const full = () => { g.classList.toggle('gm-max'); document.body.style.overflow = g.classList.contains('gm-max') ? 'hidden' : ''; requestAnimationFrame(apply); };
    g.querySelector('.gm-full').onclick = full;
    const onEsc = (e) => { if (e.key === 'Escape' && g.classList.contains('gm-max')) full(); };
    document.addEventListener('keydown', onEsc);
    let drag = null;
    svg.addEventListener('pointerdown', (e) => { if (e.target.closest('.gm-pp')) return; drag = { x: e.clientX, y: e.clientY, cx: st.cx, cy: st.cy }; svg.setPointerCapture(e.pointerId); g.classList.add('dragging'); });
    svg.addEventListener('pointermove', (e) => { if (!drag) return; const s = MW / st.z / g.clientWidth; st.cx = drag.cx - (e.clientX - drag.x) * s; st.cy = drag.cy - (e.clientY - drag.y) * s; apply(); });
    const end = () => { drag = null; g.classList.remove('dragging'); };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    svg.addEventListener('dblclick', (e) => { const r = g.getBoundingClientRect(); zoomTo(st.z * 1.8, e.clientX - r.left, e.clientY - r.top); });
    g.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey || g.classList.contains('gm-max')) { e.preventDefault(); const r = g.getBoundingClientRect(); zoomTo(st.z * (e.deltaY < 0 ? 1.35 : 1 / 1.35), e.clientX - r.left, e.clientY - r.top); }
      else { g.classList.add('hint'); clearTimeout(g._h); g._h = setTimeout(() => g.classList.remove('hint'), 1200); }
    }, { passive: false });
    g.addEventListener('keydown', (e) => {
      const k = e.key, s = 60 / st.z;
      const pp = e.target.closest && e.target.closest('.gm-pp');
      if (pp && k === 'Enter') { pick.current?.(pp.dataset.id); return; }
      if (k === '+' || k === '=') zoomTo(st.z * 1.7); else if (k === '-') zoomTo(st.z / 1.7);
      else if (k.startsWith('Arrow')) { st.cx += k === 'ArrowRight' ? s : k === 'ArrowLeft' ? -s : 0; st.cy += k === 'ArrowDown' ? s : k === 'ArrowUp' ? -s : 0; apply(); e.preventDefault(); }
    });
    svg.addEventListener('click', (e) => { const pp = e.target.closest('.gm-pp'); if (pp) pick.current?.(pp.dataset.id); });
    const ro = window.ResizeObserver ? new ResizeObserver(apply) : null;
    ro?.observe(g);
    apply();
    return () => { cancelAnimationFrame(raf); ro?.disconnect(); document.removeEventListener('keydown', onEsc); document.body.style.overflow = ''; el.innerHTML = ''; };
  }, [properties, center[0], center[1], zoom]);
  return <div ref={host} className="map-view" />;
}
