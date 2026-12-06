import { useEffect, useState } from 'react';
import { useAdmin, CHANNELS, CH_COLOR, chName } from '../context.jsx';
import { Card, Donut, HBars, Kpi } from '../components/Charts.jsx';

export default function Sources() {
  const { call, range, tick } = useAdmin();
  const [d, setD] = useState(null);
  useEffect(() => { call(`/sources?range=${range}`).then(setD).catch(() => setD({ total: 0, channels: [], sources: [], devices: [], localities: [], submissionsByRole: [] })); }, [range, tick, call]);
  if (!d) return <div className="kpis">{[0, 1, 2, 3].map((k) => <div key={k} className="kpi skeleton" style={{ minHeight: 120 }} />)}</div>;
  const tot = d.total || 1, rl = range >= 9999 ? 'all time' : `last ${range} days`;
  const ch = CHANNELS.map(([k, l]) => { const x = d.channels.find((c) => c.label === k) || { v: 0, won: 0, conv: 0 }; return { k, label: l, v: x.v, won: x.won, conv: x.conv, color: CH_COLOR[k] }; }).filter((r) => r.v || r.k !== 'manual');
  const topCh = [...ch].sort((a, b) => b.v - a.v)[0];
  const best = d.sources.filter((s) => s.v >= 3).sort((a, b) => b.conv - a.conv)[0];
  return (
    <>
      <div className="kpis">
        <Kpi label="Leads" value={d.total} sub={rl} />
        <Kpi label="Top channel" value={topCh?.v ? topCh.label : '—'} sub={topCh?.v ? `${Math.round((topCh.v / tot) * 100)}% of leads` : ''} />
        <Kpi label="Top source" value={d.sources[0]?.label || '—'} sub={d.sources[0] ? `${Math.round((d.sources[0].v / tot) * 100)}% of leads` : ''} />
        <Kpi label="Best converting source" value={best?.label || '—'} sub={best ? `${best.conv}% of its leads won` : 'needs 3+ leads per source'} />
      </div>
      <div className="agrid">
        <Card title="Leads by channel" extra={<span className="muted">{rl}</span>}><Donut rows={ch} center={[d.total, 'leads']} /></Card>
        <Card title="Channel performance" className="span2">
          <table className="tbl plain"><thead><tr><th>Channel</th><th className="r">Leads</th><th className="r">Share</th><th className="r">Won</th><th className="r">Conversion</th></tr></thead>
            <tbody>{ch.map((r) => <tr key={r.k}><td><span className="ch-tag"><i style={{ background: r.color }} />{r.label}</span></td><td className="r">{r.v}</td><td className="r">{Math.round((r.v / tot) * 100)}%</td><td className="r">{r.won}</td><td className="r">{r.conv}%</td></tr>)}</tbody></table>
        </Card>
        <Card title="Where visitors came from" className="span2" extra={<span className="muted">first visit source</span>}><HBars rows={d.sources.map((s) => ({ label: s.label, v: s.v, sub: `${s.conv}% won` }))} /></Card>
        <Card title="Device"><HBars rows={d.devices.filter((x) => x.label !== 'Unknown')} /></Card>
        <Card title="Leads by locality"><HBars rows={d.localities} /></Card>
        <Card title="Source conversion">
          <table className="tbl plain"><thead><tr><th>Source</th><th className="r">Leads</th><th className="r">Won</th><th className="r">Conversion</th></tr></thead>
            <tbody>{d.sources.map((r) => <tr key={r.label}><td>{r.label}</td><td className="r">{r.v}</td><td className="r">{r.won}</td><td className="r">{r.conv}%</td></tr>)}{!d.sources.length && <tr><td colSpan={4} className="muted">No leads in this period.</td></tr>}</tbody></table>
        </Card>
        <Card title="Listings submitted by" extra={<span className="muted">{rl}</span>}><HBars rows={d.submissionsByRole} /></Card>
      </div>
      <p className="muted sm foot-note">Sources come from the visitor’s first page view. Ad links ending in <code>?utm_source=instagram</code> (or google, facebook, whatsapp) count under that source; visits with no link count as Direct. Channel names: {CHANNELS.map(([k]) => chName(k)).join(', ')}.</p>
    </>
  );
}
