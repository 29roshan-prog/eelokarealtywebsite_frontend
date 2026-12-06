/* Small hand-built SVG/HTML charts. Colours: brand teal for single series,
   a validated categorical palette (--c1..--c6) for channels. */
export function BarChart({ series, label = 'Leads', h = 220 }) {
  const W = 640, H = h, pl = 34, pb = 26, pt = 12;
  const max = Math.max(4, ...series.map((s) => s.v));
  const step = 10 ** Math.floor(Math.log10(max)), top = Math.ceil(max / step) * step || 4;
  const bw = (W - pl - 6) / Math.max(1, series.length), gap = Math.min(6, bw * 0.3);
  const y = (v) => pt + (H - pt - pb) * (1 - v / top);
  const every = Math.ceil(series.length / 8);
  return (
    <svg className="ch" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label} per day`}>
      {[0, top / 2, top].map((t) => <g key={t}><line x1={pl} x2={W} y1={y(t)} y2={y(t)} className="ch-grid" /><text x={pl - 8} y={y(t) + 4} className="ch-ax" textAnchor="end">{Math.round(t)}</text></g>)}
      <line x1={pl} x2={W} y1={H - pb} y2={H - pb} className="ch-base" />
      {series.map((s, i) => {
        const x = pl + i * bw + gap / 2, w = Math.max(2, bw - gap), yy = y(s.v), hh = H - pb - yy, r = Math.min(4, hh, w / 2);
        return (
          <g key={i} tabIndex={0} data-tip={`${s.full}: ${s.v} ${label.toLowerCase()}`}>
            <rect x={pl + i * bw} y={pt} width={bw} height={H - pt - pb} fill="transparent" />
            {s.v > 0 && <path className="ch-bar" d={`M${x},${H - pb}V${yy + r}q0,-${r} ${r},-${r}h${w - 2 * r}q${r},0 ${r},${r}V${H - pb}z`} />}
            {i % every === 0 && <text x={x + w / 2} y={H - 8} className="ch-ax" textAnchor="middle">{s.label}</text>}
          </g>
        );
      })}
    </svg>
  );
}

export function Donut({ rows, center }) {
  const tot = rows.reduce((a, r) => a + r.v, 0) || 1, R = 54, r = 36, C = 2 * Math.PI;
  let a0 = -Math.PI / 2;
  const live = rows.filter((x) => x.v);
  const p = (ang, rad) => [70 + rad * Math.cos(ang), 70 + rad * Math.sin(ang)];
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" role="img" aria-label="Share by channel">
        {live.length ? live.map((rw) => {
          const a1 = a0 + (C * rw.v) / tot, g = live.length > 1 ? 0.025 : 0, s = a0 + g / 2, e = a1 - g / 2, large = e - s > Math.PI ? 1 : 0;
          const [ax, ay] = p(s, R), [cx, cy] = p(e, R), [ex, ey] = p(e, r), [gx, gy] = p(s, r);
          a0 = a1;
          if (live.length === 1) return <circle key={rw.label} cx="70" cy="70" r="45" fill="none" stroke={rw.color} strokeWidth="18" tabIndex={0} data-tip={`${rw.label}: ${rw.v} (100%)`} />;
          return <path key={rw.label} tabIndex={0} data-tip={`${rw.label}: ${rw.v} (${Math.round((rw.v / tot) * 100)}%)`} fill={rw.color} d={`M${ax},${ay}A${R},${R} 0 ${large} 1 ${cx},${cy}L${ex},${ey}A${r},${r} 0 ${large} 0 ${gx},${gy}z`} />;
        }) : <circle cx="70" cy="70" r="45" fill="none" stroke="#e5e7eb" strokeWidth="18" />}
        <text x="70" y="68" textAnchor="middle" className="dn-n">{center[0]}</text>
        <text x="70" y="86" textAnchor="middle" className="dn-l">{center[1]}</text>
      </svg>
      <ul className="legend">{rows.map((rw) => <li key={rw.label}><i style={{ background: rw.color }} /><span>{rw.label}</span><b>{rw.v}</b><em>{rw.v ? Math.round((rw.v / tot) * 100) : 0}%</em></li>)}</ul>
    </div>
  );
}

export function HBars({ rows, unit = '', color = 'var(--teal)' }) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  if (!rows.length) return <p className="muted">No data in this period.</p>;
  return (
    <div className="hb">
      {rows.map((r) => (
        <div className="hb-row" key={r.label} tabIndex={0} data-tip={`${r.label}: ${r.v}${unit}${r.sub ? ` · ${r.sub}` : ''}`}>
          <span className="hb-l">{r.dot && <i style={{ background: r.dot }} />}{r.label}</span>
          <span className="hb-t"><span className="hb-f" style={{ width: `${Math.max(r.v ? 2 : 0, (r.v / max) * 100)}%`, background: r.color || color }} /></span>
          <b className="hb-v">{r.v}{unit}</b>
        </div>
      ))}
    </div>
  );
}

export function Spark({ values }) {
  const W = 110, H = 32, m = Math.max(1, ...values);
  const pts = values.map((v, i) => `${((i / (values.length - 1 || 1)) * W).toFixed(1)},${(H - 2 - (v / m) * (H - 6)).toFixed(1)}`).join(' ');
  return <svg className="spark" viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><polyline points={pts} /></svg>;
}

export function Kpi({ label, value, sub, trend, extra }) {
  return (
    <div className="kpi">
      <div className="kpi-l">{label}</div>
      <div className="kpi-v">{value}</div>
      <div className="kpi-s">{trend != null && <span className={`trend ${trend >= 0 ? 'up' : 'down'}`}>{trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%</span>}{sub}</div>
      {extra}
    </div>
  );
}

export function Card({ title, extra, children, className = '' }) {
  return <section className={`acard ${className}`}><div className="acard-h"><h3>{title}</h3>{extra}</div>{children}</section>;
}
