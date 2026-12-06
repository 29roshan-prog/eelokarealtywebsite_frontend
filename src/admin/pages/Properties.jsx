import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin, PROP_ST, Pill, CH_COLOR, chName, stName, lsColor } from '../context.jsx';
import { Ico } from '../components/Shell.jsx';
import Drawer from '../components/Drawer.jsx';
import RichSelect from '../../shared/RichSelect.jsx';
import Img from '../../shared/Img.jsx';
import { ago, when } from '../../shared/format.js';

const STATUSES = ['all', 'live', 'pending', 'changes', 'paused', 'sold', 'rejected'];

export default function Properties() {
  const { call, q, tick, refresh, toast, exportCsv } = useAdmin();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('all');
  const [type, setType] = useState('all');
  const [open, setOpen] = useState(null);
  const [detail, setDetail] = useState(null);
  useEffect(() => { call('/properties').then((r) => setRows(r.items)).catch((e) => toast(e.message)); }, [tick, call]);
  useEffect(() => { if (open?.kind === 'property') call(`/properties/${open.id}`).then(setDetail).catch(() => setDetail(null)); else setDetail(null); }, [open, tick]);
  const ql = q.toLowerCase().trim();
  const list = rows.filter((r) => (status === 'all' || r.status === status) && (type === 'all' || r.type === type) && (!ql || [r.title, r.loc, r.by, r.agent, r.type].join(' ').toLowerCase().includes(ql)));
  const patch = async (r, body, msg) => { try { await call(`/properties/${r.id}`, { method: 'PATCH', body }); toast(msg); refresh(); } catch (e) { toast(e.message); } };
  const del = async (r) => { if (!window.confirm(`Delete “${r.title}” permanently? This can’t be undone.`)) return; try { await call(`/properties/${r.id}`, { method: 'DELETE' }); toast('Property deleted'); setOpen(null); refresh(); } catch (e) { toast(e.message); } };
  const cur = open && rows.find((r) => r.key === open.key);
  return (
    <>
      <div className="toolbar">
        <div className="chips">{STATUSES.map((s) => <button key={s} className={`chip${status === s ? ' on' : ''}`} onClick={() => setStatus(s)}>{s === 'all' ? 'All' : PROP_ST[s][0]} <em>{s === 'all' ? rows.length : rows.filter((r) => r.status === s).length}</em></button>)}</div>
        <div className="tb-right">
          <RichSelect id="pf-type" label="Type" value={type} onChange={setType} options={[{ value: 'all', label: 'All types' }, 'Apartment', 'Villa', 'Office', 'Plot']} />
          <button className="btn-ghost sm" onClick={() => exportCsv('properties')}>Export CSV</button>
          <a className="btn-gold sm" href="/post-property" target="_blank" rel="noopener">+ Add property</a>
        </div>
      </div>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Property</th><th>Type</th><th>Price</th><th>Status</th><th>Listed by</th><th className="r">Leads</th><th>Actions</th></tr></thead>
        <tbody>{list.map((r) => (
          <tr key={r.key} tabIndex={0} onClick={(e) => !e.target.closest('button,a,.rs,.rs-pop') && setOpen(r)} onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && setOpen(r)}>
            <td><div className="t-prop"><div className="t-th">{r.img ? <Img src={r.img} alt="" /> : <Ico n="props" />}</div><div><strong>{r.title}{r.featured && <span className="star" title="Featured"> ★</span>}</strong><span>{r.loc}</span></div></div></td>
            <td>{r.type}<span className="sub">{r.purpose === 'rent' ? 'For rent' : 'For sale'}</span></td>
            <td className="nowrap">{r.price}</td>
            <td><Pill s={PROP_ST[r.status] || PROP_ST.live} />{r.sample && <em className="smp"> Sample</em>}</td>
            <td>{r.by}<span className="sub">{r.role}{r.kind === 'submission' ? ' · submission' : r.fromSubmission ? ' · via Post Property' : ''}</span></td>
            <td className="r">{r.leads}</td>
            <td className="t-act">{r.kind === 'submission'
              ? <button className="btn-sm" onClick={() => navigate(`/approvals?sel=${r.subId}`)}>Review</button>
              : <><RichSelect className={`mini st-${PROP_ST[r.status][1]}`} label="Status" value={r.status} onChange={(v) => patch(r, { status: v }, 'Status updated')} options={['live', 'paused', 'sold'].map((s) => ({ value: s, label: PROP_ST[s][0] }))} />
                <button className={`icon-btn${r.featured ? ' on' : ''}`} data-tip={`${r.featured ? 'Remove from' : 'Feature on'} home page`} aria-label="Toggle featured" onClick={() => patch(r, { featured: !r.featured }, r.featured ? 'Removed from home page' : 'Featured on home page')}>★</button></>}</td>
          </tr>))}
          {!list.length && <tr><td colSpan={7}><div className="a-empty">No properties match.</div></td></tr>}
        </tbody></table></div>

      <Drawer open={!!cur} onClose={() => setOpen(null)}>
        {cur && <>
          <div className="dw-head"><Pill s={PROP_ST[cur.status]} /><h2>{cur.title}</h2><p>{cur.loc}</p></div>
          <div className="dw-img"><Img src={cur.img} alt="" /></div>
          <dl className="dl"><dt>Price</dt><dd>{cur.price}</dd><dt>Type</dt><dd>{cur.type} · {cur.purpose === 'rent' ? 'For rent' : 'For sale'}</dd><dt>Listed by</dt><dd>{cur.by} ({cur.role})</dd>
            {cur.agent && <><dt>Agent</dt><dd>{cur.agent}</dd></>}<dt>Leads</dt><dd>{cur.leads}</dd>{cur.views != null && <><dt>Views</dt><dd>{cur.views}</dd></>}{cur.at && <><dt>Added</dt><dd>{when(cur.at)}</dd></>}</dl>
          <div className="dw-actions">
            {cur.kind === 'submission' ? <button className="btn-gold" onClick={() => navigate(`/approvals?sel=${cur.subId}`)}>Open in approvals</button> : <>
              {cur.status !== 'paused' && <a className="btn-gold" href={`/property/${cur.id}`} target="_blank" rel="noopener">View on website</a>}
              <button className="btn-ghost" onClick={() => patch(cur, { status: cur.status === 'paused' ? 'live' : 'paused' }, 'Status updated')}>{cur.status === 'paused' ? 'Resume' : 'Pause'}</button>
              <button className="btn-ghost" onClick={() => patch(cur, { status: cur.status === 'sold' ? 'live' : 'sold' }, 'Status updated')}>{cur.status === 'sold' ? 'Mark available' : 'Mark sold / rented'}</button>
              <button className="btn-ghost" onClick={() => patch(cur, { featured: !cur.featured }, 'Updated')}>{cur.featured ? 'Unfeature' : 'Feature'}</button>
              <button className="btn-ghost danger" onClick={() => del(cur)}>Delete</button></>}
          </div>
          {detail?.reports?.length > 0 && <><h4 className="dw-sub">Reports ({detail.reports.length})</h4><div className="notes">{detail.reports.map((r) => <div className="note" key={r._id}><p><b>{r.reason}</b>{r.details ? ` — ${r.details}` : ''}</p><span>{ago(r.createdAt)}</span></div>)}</div></>}
          {detail && <><h4 className="dw-sub">Leads for this property ({detail.leads.length})</h4>
            {detail.leads.length ? <div className="mini-list">{detail.leads.slice(0, 12).map((l) => (
              <button className="mini-item" key={l._id} onClick={() => navigate(`/leads?open=${l._id}`)}><span className="ch-dot" style={{ background: CH_COLOR[l.kind] }} /><b>{l.name || 'Anonymous visitor'}</b><span>{chName(l.kind)} · {ago(l.createdAt)}</span><Pill s={[stName(l.status), lsColor(l.status)]} /></button>))}</div>
              : <p className="muted">No leads yet.</p>}</>}
        </>}
      </Drawer>
    </>
  );
}
