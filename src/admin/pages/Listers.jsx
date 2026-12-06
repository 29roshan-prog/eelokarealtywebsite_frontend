import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin, SUB_ST, PROP_ST, Pill } from '../context.jsx';
import Drawer from '../components/Drawer.jsx';
import { ago, digits, initials, waLink } from '../../shared/format.js';
import { IWhatsApp } from '../../shared/icons.jsx';

const ROLES = ['all', 'Owner', 'Agent / Broker', 'Builder / Developer'];

export default function Listers() {
  const { call, q, tick, exportCsv, toast } = useAdmin();
  const navigate = useNavigate();
  const [all, setAll] = useState([]);
  const [role, setRole] = useState('all');
  const [open, setOpen] = useState(null);
  useEffect(() => { call('/listers').then((r) => setAll(r.items)).catch((e) => toast(e.message)); }, [tick, call]);
  const ql = q.toLowerCase().trim();
  const L = all.filter((o) => (role === 'all' || o.role === role) && (!ql || [o.name, o.phone, o.email, o.role].join(' ').toLowerCase().includes(ql)));
  const o = all.find((x) => x.key === open);
  return (
    <>
      <div className="toolbar">
        <div className="chips">{ROLES.map((r) => <button key={r} className={`chip${role === r ? ' on' : ''}`} onClick={() => setRole(r)}>{r === 'all' ? 'Everyone' : r} <em>{r === 'all' ? all.length : all.filter((x) => x.role === r).length}</em></button>)}</div>
        <div className="tb-right"><button className="btn-ghost sm" onClick={() => exportCsv('listers')}>Export CSV</button></div>
      </div>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Name</th><th>Role</th><th className="r">Listings</th><th className="r">Live</th><th className="r">Pending</th><th className="r">Leads</th><th>Last activity</th><th>Contact</th></tr></thead>
        <tbody>{L.map((x) => (
          <tr key={x.key} tabIndex={0} onClick={(e) => !e.target.closest('a') && setOpen(x.key)} onKeyDown={(e) => e.key === 'Enter' && setOpen(x.key)}>
            <td><div className="t-person"><div className="p-av sm">{initials(x.name)}</div><div><strong>{x.name}{x.sample && <em className="smp"> Sample</em>}</strong><span>{x.phone || x.email || 'Catalogue partner'}</span></div></div></td>
            <td>{x.role}</td><td className="r">{x.total}</td><td className="r">{x.live}</td><td className="r">{x.pending ? <b className="amber-t">{x.pending}</b> : 0}</td><td className="r">{x.leads}</td>
            <td className="nowrap">{x.last ? ago(x.last) : '—'}</td>
            <td className="t-act">{x.phone && <a className="icon-btn wa" href={waLink(x.phone)} target="_blank" rel="noopener" aria-label={`WhatsApp ${x.name}`}><IWhatsApp /></a>}</td>
          </tr>))}
          {!L.length && <tr><td colSpan={8}><div className="a-empty">No one matches.</div></td></tr>}
        </tbody></table></div>
      <Drawer open={!!o} onClose={() => setOpen(null)}>
        {o && <>
          <div className="dw-head"><div className="person big"><div className="p-av">{initials(o.name)}</div><div><h2>{o.name}</h2><p>{o.role}</p></div></div></div>
          <div className="contact-row">{o.phone ? <><a className="c-btn" href={`tel:${digits(o.phone)}`}>Call {o.phone}</a><a className="c-btn wa" href={waLink(o.phone)} target="_blank" rel="noopener"><IWhatsApp /> WhatsApp</a></> : <p className="muted sm">Catalogue partner — contact details are managed outside the website.</p>}{o.email && <a className="c-btn" href={`mailto:${o.email}`}>Email</a>}</div>
          <div className="mini-kpis"><div><b>{o.total}</b><span>Listings</span></div><div><b>{o.live}</b><span>Live</span></div><div><b>{o.pending}</b><span>Pending</span></div><div><b>{o.leads}</b><span>Leads</span></div></div>
          <h4 className="dw-sub">Their listings</h4>
          <div className="mini-list">
            {o.properties.map((p) => <a key={p.id} className="mini-item" href={`/property/${p.id}`} target="_blank" rel="noopener"><b>{p.title}</b><span>{p.price}</span><Pill s={PROP_ST[p.status]} /></a>)}
            {o.submissions.filter((s) => s.status !== 'approved').map((s) => <button key={s.id} className="mini-item" onClick={() => navigate(`/approvals?sel=${s.id}`)}><b>{s.title}</b><span>{s.price} · {ago(s.at)}</span><Pill s={SUB_ST[s.status]} /></button>)}
          </div>
        </>}
      </Drawer>
    </>
  );
}
