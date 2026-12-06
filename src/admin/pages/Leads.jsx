import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAdmin, LEAD_ST, CHANNELS, CH_COLOR, SOURCES, chName, stName, lsColor, Pill } from '../context.jsx';
import { Ico } from '../components/Shell.jsx';
import Drawer from '../components/Drawer.jsx';
import Modal from '../../shared/Modal.jsx';
import RichSelect from '../../shared/RichSelect.jsx';
import { ago, digits, initials, waLink } from '../../shared/format.js';
import { IPhone, IWhatsApp } from '../../shared/icons.jsx';

export default function Leads() {
  const { call, q, range, tick, refresh, toast, exportCsv, settings } = useAdmin();
  const [sp, setSp] = useSearchParams();
  const [f, setF] = useState({ status: 'all', kind: 'all', source: 'all' });
  const [view, setView] = useState(sp.get('view') === 'board' ? 'board' : 'table');
  const [items, setItems] = useState([]);
  const [openId, setOpenId] = useState(sp.get('open'));
  const [note, setNote] = useState('');
  const [add, setAdd] = useState(null);
  const [props, setProps] = useState([]);
  const [over, setOver] = useState(null);
  useEffect(() => {
    const p = new URLSearchParams({ range });
    if (f.status !== 'all') p.set('status', f.status);
    if (f.kind !== 'all') p.set('kind', f.kind);
    if (f.source !== 'all') p.set('source', f.source);
    if (q) p.set('q', q);
    call(`/leads?${p}`).then((r) => setItems(r.items)).catch((e) => toast(e.message));
  }, [f, q, range, tick, call]);
  useEffect(() => { const o = sp.get('open'); if (o) setOpenId(o); }, [sp]);
  const lead = items.find((l) => l._id === openId);
  const update = async (id, body, msg) => {
    setItems((L) => L.map((l) => (l._id === id ? { ...l, ...body } : l)));
    try { await call(`/leads/${id}`, { method: 'PATCH', body }); toast(msg); refresh(); } catch (e) { toast(e.message); refresh(); }
  };
  const addNote = async () => {
    if (!note.trim()) return;
    try { await call(`/leads/${lead._id}/notes`, { method: 'POST', body: { text: note } }); setNote(''); toast('Note added'); refresh(); } catch (e) { toast(e.message); }
  };
  const openAdd = () => { setAdd({ name: '', phone: '', propertyId: '', source: 'Walk-in', message: '', err: {} }); if (!props.length) call('/properties').then((r) => setProps(r.items.filter((x) => x.kind === 'property'))).catch(() => {}); };
  const saveAdd = async () => {
    const err = {};
    if (!add.name.trim()) err.name = 'Enter a name.';
    if (digits(add.phone).length < 10) err.phone = 'Enter a 10-digit phone number.';
    if (Object.keys(err).length) { setAdd({ ...add, err }); return; }
    try { await call('/leads', { method: 'POST', body: add }); toast('Lead added'); setAdd(null); refresh(); } catch (e) { toast(e.message); }
  };
  const closeLead = () => { setOpenId(null); if (sp.get('open')) setSp({}, { replace: true }); };
  const filtered = f.status !== 'all' || f.kind !== 'all' || f.source !== 'all';
  const followUp = (l) => waLink(l.phone, `Hi ${l.name || ''}, this is Eeloka Realty following up on your enquiry${l.propertyTitle ? ` about ${l.propertyTitle}` : ''}.`);

  return (
    <>
      <div className="toolbar">
        <div className="tb-left">
          <RichSelect id="lf-st" label="Stage" value={f.status} onChange={(v) => setF({ ...f, status: v })} options={[{ value: 'all', label: 'All stages' }, ...LEAD_ST.map(([v, l]) => ({ value: v, label: l }))]} />
          <RichSelect id="lf-ch" label="Channel" value={f.kind} onChange={(v) => setF({ ...f, kind: v })} options={[{ value: 'all', label: 'All channels' }, ...CHANNELS.map(([v, l]) => ({ value: v, label: l }))]} />
          <RichSelect id="lf-src" label="Source" value={f.source} onChange={(v) => setF({ ...f, source: v })} options={[{ value: 'all', label: 'All sources' }, ...SOURCES]} />
          {filtered && <button className="link-btn" onClick={() => setF({ status: 'all', kind: 'all', source: 'all' })}>Clear</button>}
        </div>
        <div className="tb-right">
          <div className="seg sm">{['table', 'board'].map((v) => <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{v === 'table' ? 'Table' : 'Board'}</button>)}</div>
          <button className="btn-ghost sm" onClick={() => exportCsv('leads')}>Export CSV</button>
          <button className="btn-gold sm" onClick={openAdd}>+ Add lead</button>
        </div>
      </div>
      <p className="muted list-count">{items.length} lead{items.length === 1 ? '' : 's'} · {range >= 9999 ? 'all time' : `last ${range} days`}</p>

      {!items.length ? <div className="a-empty big"><Ico n="leads" s={32} /><h3>No leads here yet</h3><p>Enquiries, site visit requests, calls and WhatsApp chats from the website appear here.</p></div>
        : view === 'table' ? (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Lead</th><th>Property</th><th>Channel</th><th>Source</th><th>Stage</th><th>Agent</th><th>When</th><th>Contact</th></tr></thead>
            <tbody>{items.map((l) => (
              <tr key={l._id} tabIndex={0} onClick={(e) => !e.target.closest('button,a,.rs,.rs-pop') && setOpenId(l._id)} onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && setOpenId(l._id)}>
                <td><div className="t-person"><div className="p-av sm">{initials(l.name)}</div><div><strong>{l.name || 'Anonymous visitor'}{l.sample && <em className="smp"> Sample</em>}</strong><span>{l.phone || l.email || 'No contact details'}</span></div></div></td>
                <td>{l.propertyTitle || '—'}<span className="sub">{l.propertyLoc}</span></td>
                <td><span className="ch-tag"><i style={{ background: CH_COLOR[l.kind] }} />{chName(l.kind)}</span></td>
                <td>{l.source}<span className="sub">{l.device}</span></td>
                <td><RichSelect className={`mini st-${lsColor(l.status)}`} label="Stage" value={l.status} onChange={(v) => update(l._id, { status: v }, 'Stage updated')} options={LEAD_ST.map(([v, n]) => ({ value: v, label: n }))} /></td>
                <td>{l.agent || '—'}</td><td className="nowrap">{ago(l.createdAt)}</td>
                <td className="t-act">{l.phone ? <><a className="icon-btn" href={`tel:${digits(l.phone)}`} data-tip={`Call ${l.phone}`} aria-label="Call"><IPhone /></a><a className="icon-btn wa" href={followUp(l)} target="_blank" rel="noopener" data-tip="WhatsApp" aria-label="WhatsApp"><IWhatsApp /></a></> : <span className="muted sm">—</span>}</td>
              </tr>))}</tbody></table></div>
        ) : (
          <div className="board">{LEAD_ST.map(([k, n]) => {
            const col = items.filter((l) => l.status === k);
            return (
              <div key={k} className={`b-col${over === k ? ' over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(k); }} onDragLeave={() => setOver(null)}
                onDrop={(e) => { setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id && items.find((l) => l._id === id)?.status !== k) update(id, { status: k }, `Moved to ${n}`); }}>
                <div className="b-h"><Pill s={[n, lsColor(k)]} /><em>{col.length}</em></div>
                <AnimatePresence>{col.slice(0, 50).map((l) => (
                  <motion.div layout key={l._id} className="b-card" draggable tabIndex={0} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', l._id)} onClick={() => setOpenId(l._id)} onKeyDown={(e) => e.key === 'Enter' && setOpenId(l._id)}>
                    <strong>{l.name || 'Anonymous visitor'}</strong><span>{l.propertyTitle || chName(l.kind)}</span>
                    <div className="b-meta"><span className="ch-tag"><i style={{ background: CH_COLOR[l.kind] }} />{chName(l.kind)}</span><span>{ago(l.createdAt)}</span></div>
                    {l.agent && <div className="b-ag">{l.agent}</div>}
                  </motion.div>))}</AnimatePresence>
                {!col.length && <p className="b-empty">Drop leads here</p>}
              </div>);
          })}</div>
        )}

      <Drawer open={!!lead} onClose={closeLead}>
        {lead && <>
          <div className="dw-head"><div className="person big"><div className="p-av">{initials(lead.name)}</div><div><h2>{lead.name || 'Anonymous visitor'}</h2><p>{chName(lead.kind)} · {ago(lead.createdAt)}{lead.sample ? ' · Sample' : ''}</p></div></div></div>
          <div className="contact-row">{lead.phone && <><a className="c-btn" href={`tel:${digits(lead.phone)}`}>Call {lead.phone}</a><a className="c-btn wa" href={followUp(lead)} target="_blank" rel="noopener"><IWhatsApp /> WhatsApp</a></>}
            {lead.email && <a className="c-btn" href={`mailto:${lead.email}`}>Email</a>}
            {!lead.phone && !lead.email && <p className="muted sm">This visitor opened a WhatsApp chat or tapped call without leaving details — check your WhatsApp and call log.</p>}</div>
          <h4 className="dw-sub">Stage</h4>
          <div className="stage-seg">{LEAD_ST.map(([k, n]) => <button key={k} className={lead.status === k ? `on st-${lsColor(k)}` : ''} onClick={() => update(lead._id, { status: k }, 'Stage updated')}>{n}</button>)}</div>
          <div className="sfield" style={{ marginTop: 14 }}><label htmlFor="ld-ag">Assigned agent</label>
            <RichSelect id="ld-ag" block value={lead.agent || ''} onChange={(v) => update(lead._id, { agent: v }, v ? 'Agent assigned' : 'Unassigned')} options={[{ value: '', label: 'Unassigned' }, ...(settings?.agents || []).map((a) => ({ value: a, label: a }))]} /></div>
          <dl className="dl"><dt>Property</dt><dd>{lead.property ? <a href={`/property/${lead.property}`} target="_blank" rel="noopener">{lead.propertyTitle}</a> : '—'}</dd><dt>Channel</dt><dd>{chName(lead.kind)}</dd>
            <dt>Came from</dt><dd>{lead.source}{lead.utm ? ` (utm: ${lead.utm})` : ''}</dd><dt>Device</dt><dd>{lead.device || '—'}</dd>{lead.email && <><dt>Email</dt><dd>{lead.email}</dd></>}
            <dt>Received</dt><dd>{new Date(lead.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</dd></dl>
          {lead.message && <><h4 className="dw-sub">Message</h4><blockquote className="msg">{lead.message}</blockquote></>}
          <h4 className="dw-sub">Notes</h4>
          <div className="notes">{[...(lead.notes || [])].reverse().map((n) => <div className="note" key={n._id || n.at}><p>{n.text}</p><span>{ago(n.at)}{n.by ? ` · ${n.by}` : ''}</span></div>)}{!lead.notes?.length && <p className="muted sm">No notes yet.</p>}</div>
          <div className="note-add"><label className="sr-only" htmlFor="ld-note">Add a note</label><textarea id="ld-note" rows={2} placeholder="Add a note — call outcome, budget, next step…" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn-sm" onClick={addNote}>Add note</button></div>
          {lead.history?.length > 0 && <><h4 className="dw-sub">Activity</h4><ul className="tl">{[...lead.history].reverse().map((h) => <li key={h._id || h.at}><b>{h.text}</b><span>{ago(h.at)}</span></li>)}<li><b>Lead received via {chName(lead.kind)}</b><span>{ago(lead.createdAt)}</span></li></ul></>}
        </>}
      </Drawer>

      <Modal open={!!add} onClose={() => setAdd(null)} size="sm" label="Add lead">
        {add && <>
          <h3 className="modal-title">Add a lead</h3><p className="modal-sub">For calls, walk-ins or referrals that didn’t come through the website.</p>
          <div className="lp-grid">
            <div className="sfield"><label htmlFor="al-name">Name*</label><input id="al-name" value={add.name} className={add.err.name ? 'invalid' : ''} onChange={(e) => setAdd({ ...add, name: e.target.value })} />{add.err.name && <div className="ferr">{add.err.name}</div>}</div>
            <div className="sfield"><label htmlFor="al-phone">Phone*</label><input id="al-phone" type="tel" value={add.phone} className={add.err.phone ? 'invalid' : ''} onChange={(e) => setAdd({ ...add, phone: e.target.value })} />{add.err.phone && <div className="ferr">{add.err.phone}</div>}</div>
            <div className="sfield"><label htmlFor="al-prop">Property</label><RichSelect id="al-prop" block value={add.propertyId} onChange={(v) => setAdd({ ...add, propertyId: v })} options={[{ value: '', label: 'General enquiry' }, ...props.map((p) => ({ value: p.id, label: p.title }))]} /></div>
            <div className="sfield"><label htmlFor="al-src">Came from</label><RichSelect id="al-src" block value={add.source} onChange={(v) => setAdd({ ...add, source: v })} options={SOURCES} /></div>
          </div>
          <div className="sfield"><label htmlFor="al-msg">Notes</label><textarea id="al-msg" rows={3} value={add.message} onChange={(e) => setAdd({ ...add, message: e.target.value })} /></div>
          <button className="btn-gold full" onClick={saveAdd}>Save lead</button>
        </>}
      </Modal>
    </>
  );
}
