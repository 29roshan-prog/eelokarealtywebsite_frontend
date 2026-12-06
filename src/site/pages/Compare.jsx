import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../shared/api.js';
import Img from '../../shared/Img.jsx';
import { fmtINR, ppsf, areaText } from '../../shared/format.js';
import { ICompare } from '../../shared/icons.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function Compare() {
  const { compare, toggleCompare } = useApp();
  const [items, setItems] = useState(null);
  useEffect(() => {
    if (!compare.length) { setItems([]); return; }
    api('/properties/batch', { method: 'POST', body: { ids: compare } }).then((r) => setItems(compare.map((id) => r.items.find((p) => p.id === id)).filter(Boolean))).catch(() => setItems([]));
  }, [compare]);
  const L = items || [];
  const rates = L.map(ppsf).filter(Boolean), best = rates.length > 1 ? Math.min(...rates) : null;
  const rows = [['Price', (p) => <strong className="cmp-price">{fmtINR(p.price)}{p.purpose === 'rent' ? '/mo' : ''}</strong>], ['Location', (p) => p.loc], ['Type', (p) => p.type],
    ['Purpose', (p) => (p.purpose === 'sale' ? 'For Sale' : 'For Rent')], ['Bedrooms', (p) => p.beds || '—'], ['Bathrooms', (p) => p.baths], ['Area', areaText],
    ['Price / sq ft', (p) => (ppsf(p) ? `₹${ppsf(p).toLocaleString('en-IN')}` : '—')], ['Builder / owner', (p) => p.dev], ['Listing', (p) => p.badge], ['Amenities', (p) => (p.amenities || []).join(', ')]];
  return (
    <div className="compare-page">
      <div className="compare-header"><h1>Compare properties</h1><p>Side by side, up to 3 properties. The lowest price per sq ft is highlighted.</p></div>
      <div id="compare-content">
        {items === null ? <div className="empty-state"><p>Loading…</p></div> : !L.length ? (
          <div className="empty-state"><ICompare size={44} /><h3>Nothing to compare yet</h3><p>Tap the compare icon on any property card or property page. You can compare up to 3.</p><Link className="btn-gold" to="/search">Browse properties</Link></div>
        ) : (
          <div className="cmp-wrap"><table className="cmp-table">
            <thead><tr><th scope="col"><span className="sr-only">Detail</span></th>{L.map((p) => (
              <th scope="col" key={p.id}><div className="cmp-img"><Img src={p.images?.[0]} alt="" /></div><div className="cmp-title">{p.title}</div>
                <div className="cmp-btns"><Link className="btn-sm" to={`/property/${p.id}`}>View</Link><button className="btn-sm ghost" onClick={() => toggleCompare(p.id)}>Remove</button></div></th>))}
              {L.length < 3 && <th><Link className="cmp-add" to="/search">+ Add property</Link></th>}</tr></thead>
            <tbody>{rows.map(([l, f]) => (
              <tr key={l}><th scope="row" className="cmp-l">{l}</th>{L.map((p) => <td key={p.id} className={l === 'Price / sq ft' && best && ppsf(p) === best ? 'cmp-best' : ''}>{f(p)}</td>)}{L.length < 3 && <td />}</tr>))}
            </tbody></table></div>
        )}
      </div>
    </div>
  );
}
