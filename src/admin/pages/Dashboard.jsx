import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAdmin, CHANNELS, CH_COLOR, LEAD_ST, chName, stName, lsColor, Pill } from '../context.jsx';
import { BarChart, Card, Donut, HBars, Kpi, Spark } from '../components/Charts.jsx';
import { Ico } from '../components/Shell.jsx';
import { ago, fmtINR, initials } from '../../shared/format.js';

export const daySeries = (perDay) => perDay.map((d) => { const dt = new Date(d.date); return { v: d.v, label: dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), full: dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) }; });

export default function Dashboard() {
  const { call, range, tick } = useAdmin();
  const navigate = useNavigate();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { call(`/overview?range=${range}`).then(setD).catch((e) => setErr(e.message)); }, [range, tick, call]);
  if (err) return <div className="a-empty big"><h3>Couldn’t load the dashboard</h3><p>{err}</p></div>;
  if (!d) return <div className="kpis">{[0, 1, 2, 3].map((k) => <div key={k} className="kpi skeleton" style={{ minHeight: 120 }} />)}</div>;
  const k = d.kpis, rl = range >= 9999 ? 'all time' : `last ${range} days`;
  const chRows = CHANNELS.map(([c, l]) => ({ label: l, v: d.channels[c] || 0, color: CH_COLOR[c] })).filter((r) => r.v || r.label !== 'Added by team');
  const srcRows = Object.entries(d.sources).map(([label, v]) => ({ label, v })).sort((a, b) => b.v - a.v);
  const stage = LEAD_ST.map(([s, l]) => ({ label: l, v: d.pipeline[s] || 0, color: s === 'won' ? 'var(--ok)' : s === 'lost' ? '#b9c2c2' : 'var(--teal)' }));
  const series = daySeries(d.perDay);
  return (
    <>
      <div className="kpis">
        <Kpi label="Live listings" value={k.live} sub={`${k.sold} sold / rented · ${k.paused} paused`} />
        <Kpi label="Waiting for approval" value={k.pending} sub={k.pending ? `oldest ${ago(k.oldestPending)}` : 'queue is clear'} extra={<button className="kpi-go" onClick={() => navigate('/approvals')}>Review →</button>} />
        <Kpi label="Leads" value={k.leads} trend={k.trend} sub=" vs previous period" extra={<Spark values={series.slice(-14).map((s) => s.v)} />} />
        <Kpi label="Deals won" value={k.won} sub={`${k.conversion}% of leads · ${k.newLeads} new to contact`} />
      </div>
      <div className="agrid">
        <Card title="Leads per day" className="span2" extra={<span className="muted">{rl}</span>}><BarChart series={series} /></Card>
        <Card title="Lead channels"><Donut rows={chRows} center={[k.leads, 'leads']} /></Card>
        <Card title="Approval queue" className="span2" extra={<span className="count">{k.pending}</span>}>
          {d.pendingPreview.length ? (
            <div className="q-list">{d.pendingPreview.map((s) => (
              <div className="q-item" key={s._id}><div className="q-ic"><Ico n="props" s={20} /></div>
                <div className="q-main"><strong>{s.project || `${s.ptype} in ${s.locality}`}</strong><span>{fmtINR(s.price)}{s.purpose === 'rent' ? '/mo' : ''} · {s.contact?.name} ({s.contact?.role}) · {ago(s.createdAt)}</span></div>
                <Link className="btn-sm" to={`/approvals?sel=${s._id}`}>Review</Link></div>))}
              {k.pending > 4 && <Link className="link-btn" to="/approvals">See all {k.pending}</Link>}</div>
          ) : <div className="a-empty"><Ico n="approvals" s={28} /><p>No listings waiting. New submissions from “Post Property” appear here.</p></div>}
        </Card>
        <Card title="Traffic sources" extra={<span className="muted">{rl}</span>}><HBars rows={srcRows} /></Card>
        <Card title="Pipeline by stage" extra={<Link className="link-btn" to="/leads?view=board">Open board</Link>}><HBars rows={stage} /></Card>
        <Card title="Recent leads" className="span2" extra={<Link className="link-btn" to="/leads">All leads</Link>}>
          {d.recentLeads.length ? <table className="tbl"><thead><tr><th>Lead</th><th>Property</th><th>Channel</th><th>Stage</th><th>When</th></tr></thead><tbody>
            {d.recentLeads.map((l) => (
              <tr key={l._id} tabIndex={0} onClick={() => navigate(`/leads?open=${l._id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`/leads?open=${l._id}`)}>
                <td><div className="t-person"><div className="p-av sm">{initials(l.name)}</div><div><strong>{l.name || 'Anonymous visitor'}{l.sample && <em className="smp"> Sample</em>}</strong><span>{l.phone || l.email || 'No contact details'}</span></div></div></td>
                <td>{l.propertyTitle || '—'}</td><td><span className="ch-tag"><i style={{ background: CH_COLOR[l.kind] }} />{chName(l.kind)}</span></td>
                <td><Pill s={[stName(l.status), lsColor(l.status)]} /></td><td className="nowrap">{ago(l.createdAt)}</td></tr>))}
          </tbody></table> : <div className="a-empty"><p>No leads yet.</p></div>}
        </Card>
        <Card title="Most enquired properties" className="span3" extra={<span className="muted">{rl}</span>}><HBars rows={d.topProperties} /></Card>
      </div>
    </>
  );
}
