import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAdmin, SUB_ST, Pill } from '../context.jsx';
import { Ico } from '../components/Shell.jsx';
import Modal from '../../shared/Modal.jsx';
import RichSelect from '../../shared/RichSelect.jsx';
import Img from '../../shared/Img.jsx';
import { ago, when, fmtINR, digits, initials, waLink } from '../../shared/format.js';
import { ICheck, IWhatsApp } from '../../shared/icons.jsx';

const subTitle = (s) => s.project || `${s.beds && !/not/i.test(s.beds) ? `${s.beds} BHK ` : ''}${s.ptype} in ${s.locality}`;
const subPrice = (s) => fmtINR(s.price) + (s.purpose === 'rent' ? '/mo' : '');
const CHECKS = [['identity', 'Lister identity confirmed (phone call)'], ['docs', 'Ownership / RERA documents checked'], ['price', 'Price in line with the area'], ['photos', 'Photos are genuine and clear']];
const BADGES = ['Verified Listing', 'Verified Owner', 'RERA Registered', 'New Launch', 'Premium Listing'];
const REASONS = ['Duplicate listing', 'Could not verify the lister', 'Incorrect or misleading details', 'Property not available', 'Outside our service area'];
const FIXES = ['Add clear photos', 'Confirm the price', 'Share ownership documents', 'Add the full address', 'Improve the description'];

export default function Approvals() {
  const { call, q, tick, refresh, toast, settings } = useAdmin();
  const [sp, setSp] = useSearchParams();
  const [tab, setTab] = useState('pending');
  const [data, setData] = useState({ items: [], counts: {} });
  const [sel, setSel] = useState(sp.get('sel'));
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { call(`/submissions?status=${tab}&q=${encodeURIComponent(q)}`).then(setData).catch((e) => toast(e.message)); }, [tab, q, tick, call]);
  useEffect(() => { if (!data.items.find((s) => s._id === sel)) setSel(data.items[0]?._id || null); }, [data]);
  const s = data.items.find((x) => x._id === sel);
  const notifyDefault = settings ? settings.notifyLister !== false : true;

  const act = async (path, body, msg) => {
    setBusy(true);
    try { await call(`/submissions/${s._id}/${path}`, { method: 'POST', body }); toast(msg); setModal(null); refresh(); return true; }
    catch (e) { toast(e.message); return false; } finally { setBusy(false); }
  };
  const approve = async () => {
    if (await act('approve', { title: form.title, badge: form.badge, agent: form.agent, featured: form.featured }, 'Published — it’s live on the website') && form.notify && s.contact.phone)
      window.open(waLink(s.contact.phone, `Hi ${s.contact.name}, good news — your listing “${form.title}” is now live on Eeloka Realty. We’ll share enquiries with you as they come in. — Team Eeloka`), '_blank', 'noopener');
  };
  const changes = async () => {
    if (!form.message?.trim()) { setForm({ ...form, err: 'Write what needs to change.' }); return; }
    if (await act('changes', { message: form.message }, 'Marked as changes requested') && form.notify)
      window.open(waLink(s.contact.phone, `Hi ${s.contact.name}, thanks for listing with Eeloka Realty. Before we publish “${subTitle(s)}”, please:\n${form.message}\n— Team Eeloka`), '_blank', 'noopener');
  };
  const reject = async () => {
    if (await act('reject', { reason: form.reason, note: form.note }, 'Listing rejected') && form.notify)
      window.open(waLink(s.contact.phone, `Hi ${s.contact.name}, thank you for listing with Eeloka Realty. We’re unable to publish “${subTitle(s)}” right now (${form.reason}). Reply here if you’d like to discuss. — Team Eeloka`), '_blank', 'noopener');
  };
  const check = async (k, v) => {
    const id = s._id;
    setData((d) => ({ ...d, items: d.items.map((x) => (x._id === id ? { ...x, checks: { ...(x.checks || {}), [k]: v } } : x)) }));
    try { await call(`/submissions/${id}/checks`, { method: 'PATCH', body: { [k]: v } }); } catch (e) { toast(e.message); refresh(); }
  };
  const pick = (id) => { setSel(id); setSp({}, { replace: true }); if (window.innerWidth < 1100) setTimeout(() => document.querySelector('.ap-detail')?.scrollIntoView({ behavior: 'smooth' }), 60); };

  return (
    <>
      <div className="tabs" role="tablist">
        {Object.keys(SUB_ST).map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => { setTab(t); setSel(null); }}>
          {tab === t && <motion.span layoutId="tab-pill" className="tab-pill" />}<span>{SUB_ST[t][0]}</span><em>{data.counts[t] || 0}</em></button>)}
      </div>
      {data.items.length ? (
        <div className="ap-split">
          <div className="ap-list">
            <AnimatePresence initial={false}>{data.items.map((x) => (
              <motion.button layout key={x._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }} className={`ap-item${x._id === sel ? ' on' : ''}`} onClick={() => pick(x._id)}>
                <div className="ap-thumb">{x.photos?.[0] ? <Img src={x.photos[0]} alt="" /> : <Ico n="props" s={22} />}</div>
                <div className="ap-main"><strong>{subTitle(x)}</strong><span>{[x.locality, x.city].filter(Boolean).join(', ')}</span><span className="ap-meta">{subPrice(x)} · {x.contact?.name} · {ago(x.createdAt)}</span></div>
                {x.sample && <em className="smp">Sample</em>}
              </motion.button>))}</AnimatePresence>
          </div>
          {s && (
            <motion.div key={s._id} className="ap-detail" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
              <div className="sd-head"><div><div className="sd-st"><Pill s={SUB_ST[s.status]} />{s.sample && <em className="smp"> Sample</em>}</div><h2>{subTitle(s)}</h2><p>{[s.address, s.locality, s.city, s.pincode].filter(Boolean).join(', ')}</p></div><div className="sd-price">{subPrice(s)}</div></div>
              <div className="sd-photos">{s.photos?.length ? s.photos.map((src) => <a key={src} className="sd-ph" href={src} target="_blank" rel="noopener"><Img src={src} alt="Listing photo" /></a>)
                : <div className="sd-noph"><Ico n="props" s={22} /> No photos uploaded — ask the lister to send them on WhatsApp.</div>}</div>
              <div className="sd-actions">
                {(s.status === 'pending' || s.status === 'changes') && <>
                  <button className="btn-gold" onClick={() => { setForm({ title: subTitle(s), badge: /owner/i.test(s.contact.role) ? 'Verified Owner' : 'Verified Listing', agent: '', featured: false, notify: notifyDefault }); setModal('approve'); }}><ICheck /> Approve &amp; publish</button>
                  <button className="btn-ghost" onClick={() => { setForm({ message: '', notify: notifyDefault }); setModal('changes'); }}>Request changes</button>
                  <button className="btn-ghost danger" onClick={() => { setForm({ reason: REASONS[0], note: '', notify: false }); setModal('reject'); }}>Reject</button></>}
                {s.status === 'approved' && s.property && <a className="btn-gold" href={`/property/${s.property}`} target="_blank" rel="noopener">View on website</a>}
                {s.status === 'rejected' && <button className="btn-ghost" onClick={() => act('reopen', {}, 'Moved back to pending')}>Move back to pending</button>}
              </div>
              <div className="sd-grid">
                <div className="sd-box"><h4>Property details</h4><dl className="dl">{[['Purpose', s.purpose === 'rent' ? 'For Rent' : 'For Sale'], ['Category', s.category], ['Type', s.ptype], ['Price', subPrice(s) + (s.negotiable ? ' · negotiable' : '')], ['Bedrooms', s.beds], ['Bathrooms', s.baths], ['Area', s.area ? `${s.area.toLocaleString('en-IN')} sq ft` : ''], ['Furnishing', s.furnish], ['Floor', s.floor], ['Availability', s.availability], ['Maintenance', s.maintenance ? `₹${s.maintenance.toLocaleString('en-IN')}/month` : ''], ['Available from', s.availableFrom]].filter((f) => f[1]).map(([a, b]) => <div key={a} style={{ display: 'contents' }}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
                <div className="sd-box"><h4>Listed by</h4>
                  <div className="person"><div className="p-av">{initials(s.contact.name)}</div><div><strong>{s.contact.name}</strong><span>{s.contact.role} · came via {s.source?.channel || 'Direct'}</span></div></div>
                  <div className="contact-row"><a className="c-btn" href={`tel:${digits(s.contact.phone)}`}>Call {s.contact.phone}</a><a className="c-btn wa" href={waLink(s.contact.phone)} target="_blank" rel="noopener"><IWhatsApp /> WhatsApp</a>{s.contact.email && <a className="c-btn" href={`mailto:${s.contact.email}`}>Email</a>}</div>
                  <p className="muted sm">Submitted {when(s.createdAt)} · ref {s.ref}</p></div>
                <div className="sd-box span2"><h4>Description</h4><p className="sd-desc">{s.desc}</p>{s.amenities?.length > 0 && <div className="chips">{s.amenities.map((a) => <span key={a} className="chip static">{a}</span>)}</div>}</div>
                <div className="sd-box"><h4>Verification checklist <span className="muted">{CHECKS.filter(([k]) => s.checks?.[k]).length}/4</span></h4>
                  {CHECKS.map(([k, l]) => <label className="ck" key={k}><input type="checkbox" checked={!!s.checks?.[k]} onChange={(e) => check(k, e.target.checked)} /> {l}</label>)}</div>
                <div className="sd-box"><h4>Review history</h4><ul className="tl">{[...(s.history || [])].reverse().map((h) => <li key={h._id || h.at}><b>{h.text}</b><span>{when(h.at)} · {ago(h.at)}{h.by ? ` · ${h.by}` : ''}</span></li>)}</ul></div>
              </div>
            </motion.div>)}
        </div>
      ) : (
        <div className="a-empty big"><Ico n="approvals" s={36} /><h3>Nothing {tab === 'pending' ? 'waiting for review' : 'here'}</h3>
          <p>{tab === 'pending' ? 'When an owner, agent or builder posts a property on the website, it lands here for you to approve.' : `Listings you move to “${SUB_ST[tab][0]}” show here.`}</p>
          <a className="btn-ghost" href="/post-property" target="_blank" rel="noopener">Try posting a property</a></div>
      )}

      <Modal open={modal === 'approve'} onClose={() => setModal(null)} size="sm" label="Approve listing">
        <h3 className="modal-title">Approve and publish</h3><p className="modal-sub">The listing goes live on the website straight away.</p>
        <div className="sfield"><label htmlFor="ap-title">Listing title</label><input id="ap-title" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div className="lp-grid">
          <div className="sfield"><label htmlFor="ap-badge">Badge</label><RichSelect id="ap-badge" block value={form.badge} onChange={(v) => setForm({ ...form, badge: v })} options={BADGES} /></div>
          <div className="sfield"><label htmlFor="ap-agent">Assigned agent</label><RichSelect id="ap-agent" block value={form.agent} onChange={(v) => setForm({ ...form, agent: v })} options={[{ value: '', label: 'Eeloka Team' }, ...(settings?.agents || []).map((a) => ({ value: a, label: a }))]} /></div>
        </div>
        <label className="fp-check"><input type="checkbox" checked={!!form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Feature on the home page</label>
        <label className="fp-check" style={{ marginTop: 8 }}><input type="checkbox" checked={!!form.notify} onChange={(e) => setForm({ ...form, notify: e.target.checked })} /> Tell the lister on WhatsApp</label>
        <button className="btn-gold full" disabled={busy} onClick={approve}>{busy ? 'Publishing…' : 'Publish listing'}</button>
      </Modal>
      <Modal open={modal === 'changes'} onClose={() => setModal(null)} size="sm" label="Request changes">
        <h3 className="modal-title">Request changes</h3><p className="modal-sub">Tell {s?.contact?.name || 'the lister'} what to fix. The listing stays hidden until you approve it.</p>
        <div className="chips" style={{ marginBottom: 10 }}>{FIXES.map((t) => <button key={t} className="chip" onClick={() => setForm({ ...form, err: '', message: `${form.message ? `${form.message}\n` : ''}• ${t}` })}>{t}</button>)}</div>
        <textarea className="enq-input enq-textarea" rows={4} aria-label="What needs to change" placeholder="What needs to change?" value={form.message || ''} onChange={(e) => setForm({ ...form, message: e.target.value, err: '' })} />
        {form.err && <div className="ferr">{form.err}</div>}
        <label className="fp-check"><input type="checkbox" checked={!!form.notify} onChange={(e) => setForm({ ...form, notify: e.target.checked })} /> Send this to the lister on WhatsApp</label>
        <button className="btn-gold full" disabled={busy} onClick={changes}>Send request</button>
      </Modal>
      <Modal open={modal === 'reject'} onClose={() => setModal(null)} size="sm" label="Reject listing">
        <h3 className="modal-title">Reject listing</h3><p className="modal-sub">{s && subTitle(s)} won’t be published.</p>
        <div className="report-opts" role="radiogroup">{REASONS.map((r) => <label className="radio-row" key={r}><input type="radio" name="rj" checked={form.reason === r} onChange={() => setForm({ ...form, reason: r })} /> {r}</label>)}</div>
        <textarea className="enq-input enq-textarea" rows={2} aria-label="Note" placeholder="Note for your team (optional)" value={form.note || ''} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        <label className="fp-check"><input type="checkbox" checked={!!form.notify} onChange={(e) => setForm({ ...form, notify: e.target.checked })} /> Tell the lister on WhatsApp</label>
        <button className="btn-gold full danger-fill" disabled={busy} onClick={reject}>Reject listing</button>
      </Modal>
    </>
  );
}
