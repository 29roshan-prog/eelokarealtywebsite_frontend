import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../shared/api.js';
import { fmtINR } from '../../shared/format.js';
import RichSelect from '../../shared/RichSelect.jsx';
import VectorMap from '../../shared/VectorMap.jsx';
import { IFilter, IGrid, IList, IMap, ISearch, IX, IHome } from '../../shared/icons.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { useApp } from '../context/AppContext.jsx';

const TYPES = [['Apartment', 'Apartments'], ['Villa', 'Villas & Houses'], ['Office', 'Commercial / Office'], ['Plot', 'Plots & Land']];
const SORTS = [{ value: 'rel', label: 'Relevance' }, { value: 'plh', label: 'Price: Low to High' }, { value: 'phl', label: 'Price: High to Low' }, { value: 'new', label: 'Newest first' }, { value: 'area', label: 'Largest area' }];
const budgets = (purpose) => (purpose === 'rent' ? [0, 20000, 30000, 40000, 60000, 100000, 200000] : [0, 5e6, 6.5e6, 8e6, 1e7, 1.25e7, 1.5e7, 2e7]);

export default function Search() {
  const [sp, setSp] = useSearchParams();
  const navigate = useNavigate();
  const { searches, setSearches, toast } = useApp();
  const F = {
    purpose: sp.get('purpose') || 'all', q: sp.get('q') || '', types: (sp.get('types') || '').split(',').filter(Boolean),
    beds: Number(sp.get('beds')) || 0, min: Number(sp.get('min')) || 0, max: Number(sp.get('max')) || 0, dev: sp.get('dev') || '',
    newOnly: sp.get('new') === '1', sort: sp.get('sort') || 'rel', view: sp.get('view') || 'grid',
  };
  const [qInput, setQInput] = useState(F.q);
  const [panel, setPanel] = useState(false);
  const [data, setData] = useState({ items: [], devs: [] });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const set = (patch) => {
    const next = new URLSearchParams(sp);
    Object.entries(patch).forEach(([k, v]) => {
      const key = k === 'newOnly' ? 'new' : k;
      const val = Array.isArray(v) ? v.join(',') : v === true ? '1' : v;
      if (!val || val === 'all' || (key === 'sort' && val === 'rel') || (key === 'view' && val === 'grid')) next.delete(key); else next.set(key, String(val));
    });
    setSp(next, { replace: true });
  };

  useEffect(() => { setQInput(F.q); }, [F.q]);
  useEffect(() => { const t = setTimeout(() => { if (qInput !== F.q) set({ q: qInput }); }, 300); return () => clearTimeout(t); }, [qInput]);

  const apiQuery = useMemo(() => {
    const p = new URLSearchParams();
    if (F.purpose !== 'all') p.set('purpose', F.purpose);
    if (F.q) p.set('q', F.q);
    if (F.types.length) p.set('types', F.types.join(','));
    if (F.beds) p.set('beds', F.beds);
    if (F.min) p.set('min', F.min);
    if (F.max) p.set('max', F.max);
    if (F.dev) p.set('dev', F.dev);
    if (F.newOnly) p.set('newOnly', '1');
    if (F.sort !== 'rel') p.set('sort', F.sort);
    return p.toString();
  }, [sp]);

  useEffect(() => {
    const ctl = new AbortController();
    setLoading(true);
    api(`/properties?${apiQuery}`, { signal: ctl.signal }).then((r) => { setData(r); setErr(''); setLoading(false); }).catch((e) => { if (e.name !== 'AbortError') { setErr(e.message); setLoading(false); } });
    return () => ctl.abort();
  }, [apiQuery]);

  const chips = [];
  if (F.q) chips.push([`“${F.q}”`, { q: '' }]);
  F.types.forEach((t) => chips.push([TYPES.find((x) => x[0] === t)?.[1] || t, { types: F.types.filter((x) => x !== t) }]));
  if (F.beds) chips.push([`${F.beds}+ beds`, { beds: 0 }]);
  if (F.min) chips.push([`From ${fmtINR(F.min)}`, { min: 0 }]);
  if (F.max) chips.push([`Up to ${fmtINR(F.max)}`, { max: 0 }]);
  if (F.dev) chips.push([F.dev, { dev: '' }]);
  if (F.newOnly) chips.push(['New launches', { newOnly: false }]);
  const filterCount = chips.filter((c) => !c[0].startsWith('“')).length;
  const clearAll = () => set({ q: '', types: [], beds: 0, min: 0, max: 0, dev: '', newOnly: false });
  const bo = budgets(F.purpose);
  const what = F.purpose === 'rent' ? 'for rent' : F.purpose === 'sale' ? 'for sale' : '';

  const saveSearch = () => {
    const label = [F.purpose === 'rent' ? 'Rent' : F.purpose === 'sale' ? 'Buy' : 'All', ...chips.map((c) => c[0])].join(' · ');
    if (searches.some((s) => s.label === label)) { toast('This search is already saved'); return; }
    setSearches([{ label, qs: sp.toString(), at: Date.now() }, ...searches]);
    toast('Search saved — see it under My Account › Saved Searches');
  };

  return (
    <div className="search-page">
      <div className="search-topbar">
        <div className="stop-search"><ISearch size={18} /><input className="stop-input" type="search" aria-label="Search properties" placeholder="Search area, project or builder…" value={qInput} onChange={(e) => setQInput(e.target.value)} /></div>
        <div className="seg" role="group" aria-label="Buy or rent">
          {[['all', 'All'], ['sale', 'Buy'], ['rent', 'Rent']].map(([v, l]) => (
            <button key={v} className={F.purpose === v ? 'on' : ''} aria-pressed={F.purpose === v} onClick={() => set({ purpose: v, min: 0, max: 0 })}>{l}</button>
          ))}
        </div>
        <button className={`fbtn${panel ? ' active' : ''}`} onClick={() => setPanel(!panel)} aria-expanded={panel} aria-controls="filter-panel">
          <IFilter /> Filters {filterCount > 0 && <span className="fcount">{filterCount}</span>}
        </button>
        <div className="sr-sort">
          <RichSelect id="sort-sel" label="Sort by" value={F.sort} onChange={(v) => set({ sort: v })} options={SORTS} />
          <div className="view-toggle" role="group" aria-label="View">
            {[['grid', <IGrid key="g" />, 'Grid view'], ['list', <IList key="l" />, 'List view'], ['map', <IMap key="m" />, 'Map view']].map(([v, icon, l]) => (
              <button key={v} className={F.view === v ? 'active' : ''} aria-pressed={F.view === v} aria-label={l} title={l} onClick={() => set({ view: v })}>{icon}</button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {panel && (
          <motion.div id="filter-panel" className="filter-panel" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
            <div className="fp-group"><div className="fp-label">Property type</div><div className="chips">
              {TYPES.map(([v, l]) => { const on = F.types.includes(v); return <button key={v} className={`chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => set({ types: on ? F.types.filter((x) => x !== v) : [...F.types, v] })}>{l}</button>; })}
            </div></div>
            <div className="fp-group"><div className="fp-label">Bedrooms</div><div className="chips">
              {[[0, 'Any'], [1, '1+'], [2, '2+'], [3, '3+'], [4, '4+']].map(([v, l]) => <button key={v} className={`chip${F.beds === v ? ' on' : ''}`} aria-pressed={F.beds === v} onClick={() => set({ beds: v })}>{l}</button>)}
            </div></div>
            <div className="fp-group"><div className="fp-label">Budget</div><div className="fp-row">
              <RichSelect id="fp-min" label="Minimum budget" value={F.min} onChange={(v) => set({ min: v })} options={bo.map((v) => ({ value: v, label: v ? fmtINR(v) : 'No min' }))} />
              <span>to</span>
              <RichSelect id="fp-max" label="Maximum budget" value={F.max} onChange={(v) => set({ max: v })} options={bo.map((v) => ({ value: v, label: v ? fmtINR(v) : 'No max' }))} />
            </div></div>
            <div className="fp-group"><div className="fp-label">Builder / owner</div>
              <RichSelect id="fp-dev" block label="Builder or owner" value={F.dev} onChange={(v) => set({ dev: v })} options={[{ value: '', label: 'Any builder or owner' }, ...data.devs.map((d) => ({ value: d, label: d }))]} />
            </div>
            <div className="fp-group"><label className="fp-check"><input type="checkbox" checked={F.newOnly} onChange={(e) => set({ newOnly: e.target.checked })} /> New launches only</label></div>
            <div className="fp-actions"><button className="btn-ghost" onClick={clearAll}>Clear filters</button><button className="btn-gold" onClick={() => setPanel(false)}>Show {data.items.length} results</button></div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="search-results">
        <div className="sr-header">
          <div className="sr-count" aria-live="polite"><strong>{loading ? '…' : data.items.length}</strong> {data.items.length === 1 ? 'property' : 'properties'} {what} in <strong>Bangalore</strong></div>
          <button className="save-search" onClick={saveSearch}>☆ Save search</button>
        </div>
        {chips.length > 0 && (
          <div className="active-chips">
            <AnimatePresence>{chips.map(([l, p]) => <motion.button layout key={l} className="achip" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} onClick={() => set(p)}>{l} <IX /></motion.button>)}</AnimatePresence>
            <button className="achip-clear" onClick={clearAll}>Clear all</button>
          </div>
        )}
        {err ? <div className="empty-state"><h3>Couldn’t load properties</h3><p>{err}</p></div>
          : !loading && !data.items.length ? (
            <div className="empty-state"><IHome size={34} /><h3>No properties match</h3><p>Try removing a filter or searching a nearby area.</p><button className="btn-gold" onClick={clearAll}>Clear filters</button></div>
          ) : F.view === 'map' ? (
            <VectorMap properties={data.items} onPick={(id) => navigate(`/property/${id}`)} />
          ) : (
            <motion.div layout className={`prop-grid${F.view === 'list' ? ' list-view' : ''}`}>
              {loading && !data.items.length ? [0, 1, 2].map((k) => <div key={k} className="pcard skeleton" />) : data.items.map((p, i) => <PropertyCard key={p.id} p={p} index={i} />)}
            </motion.div>
          )}
      </div>
    </div>
  );
}
