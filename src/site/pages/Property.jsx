import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../../shared/api.js';
import Img from '../../shared/Img.jsx';
import Modal from '../../shared/Modal.jsx';
import { fmtINR, ppsf, areaText, mapsDir, mapsView, digits, isEmail, initials } from '../../shared/format.js';
import { ICheck, IHeart, IShare, ICompare, IPin, IDir, ICopy, IFlag, IShield, IWhatsApp, IMail, ICalc, IExternal } from '../../shared/icons.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { Reveal } from '../components/Reveal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { WhatsAppFab } from '../components/Layout.jsx';

function Lightbox({ images, index, onClose, title }) {
  const [i, setI] = useState(index);
  useEffect(() => setI(index), [index]);
  useEffect(() => {
    const k = (e) => { if (e.key === 'ArrowRight') setI((x) => (x + 1) % images.length); if (e.key === 'ArrowLeft') setI((x) => (x - 1 + images.length) % images.length); };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [images.length]);
  return (
    <Modal open onClose={onClose} size="lb" label={`${title} photos`}>
      <div className="lb-stage">
        <motion.div key={i} className="lb-img" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }}><Img src={images[i]} alt={`${title} photo ${i + 1}`} loading="eager" /></motion.div>
      </div>
      <div className="lb-bar">
        <button className="lb-nav" onClick={() => setI((i - 1 + images.length) % images.length)} aria-label="Previous photo">‹</button>
        <span>{i + 1} / {images.length}</span>
        <button className="lb-nav" onClick={() => setI((i + 1) % images.length)} aria-label="Next photo">›</button>
      </div>
      {images.length > 1 && <div className="lb-thumbs">{images.map((src, k) => <button key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}><Img src={src} alt="" /></button>)}</div>}
    </Modal>
  );
}

function EmiRow({ label, value, min, max, step, set, fmt }) {
  return <label className="emi-row"><span>{label}<b>{fmt(value)}</b></span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} aria-label={label} /></label>;
}

function Emi({ price }) {
  const [down, setDown] = useState(20), [rate, setRate] = useState(8.5), [years, setYears] = useState(20);
  const loan = price * (1 - down / 100), r = rate / 1200, n = years * 12;
  const emi = r ? (loan * r * (1 + r) ** n) / ((1 + r) ** n - 1) : loan / n;
  const total = emi * n, interest = total - loan, share = Math.round((loan / total) * 100);
  return (
    <div className="emi">
      <div className="emi-controls">
        <EmiRow label="Down payment" value={down} min={10} max={60} step={5} set={setDown} fmt={(v) => `${v}% · ${fmtINR(price * v / 100)}`} />
        <EmiRow label="Interest rate" value={rate} min={6.5} max={12} step={0.1} set={setRate} fmt={(v) => `${v.toFixed(1)}%`} />
        <EmiRow label="Loan tenure" value={years} min={5} max={30} step={1} set={setYears} fmt={(v) => `${v} years`} />
      </div>
      <div className="emi-out">
        <div className="emi-ring" style={{ '--p': share }} aria-label={`Principal is ${share}% of total repayment`}><div><span>Monthly EMI</span><strong>{fmtINR(emi)}</strong></div></div>
        <ul className="legend">
          <li><i style={{ background: 'var(--teal)' }} /><span>Loan amount</span><b>{fmtINR(loan)}</b></li>
          <li><i style={{ background: 'var(--gold)' }} /><span>Total interest</span><b>{fmtINR(interest)}</b></li>
        </ul>
        <p className="muted sm">An estimate only — your bank’s rate and charges decide the final EMI.</p>
      </div>
    </div>
  );
}

export default function Property() {
  const { id } = useParams();
  const app = useApp();
  const { saved, compare, toggleSave, toggleCompare, user, logLead, openWhatsApp, toast, whatsapp, setEnquiries, enquiries } = app;
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [lb, setLb] = useState(null);
  const [share, setShare] = useState(false);
  const [report, setReport] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', msg: '' });
  const [formErr, setFormErr] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => { setData(null); setErr(''); api(`/properties/${id}`).then(setData).catch((e) => setErr(e.message)); window.scrollTo(0, 0); }, [id]);
  useEffect(() => { if (user) setForm((f) => ({ ...f, name: f.name || user.name || '', email: f.email || user.email || '', phone: f.phone || user.phone || '' })); }, [user]);
  useEffect(() => { if (data) document.title = `${data.property.title} — Eeloka Realty`; }, [data]);

  const p = data?.property;
  const imgs = useMemo(() => (p?.images?.length ? p.images : ['']), [p]);
  if (err) return <div className="detail-page"><div className="empty-state" style={{ maxWidth: 560, margin: '40px auto' }}><h3>Property not found</h3><p>{err}</p><Link className="btn-gold" to="/search">Browse properties</Link></div></div>;
  if (!p) return <div className="detail-page"><div className="detail-gallery skeleton-gallery"><div className="dg-cell detail-gallery-main skeleton" /><div className="dg-cell skeleton" /><div className="dg-cell skeleton" /></div></div>;

  const sv = saved.includes(p.id), cm = compare.includes(p.id), rate = ppsf(p);
  const sold = p.status === 'sold';
  const send = async (kind) => {
    const { name, email, phone, msg } = form;
    if (!name.trim() || !phone.trim()) { setFormErr('Add your name and phone number so we can reach you.'); return; }
    if (digits(phone).length < 10) { setFormErr('Enter a valid 10-digit phone number.'); return; }
    if (email && !isEmail(email)) { setFormErr('That email address doesn’t look right.'); return; }
    setFormErr(''); setSending(true);
    const text = msg.trim() || (kind === 'viewing' ? 'I would like to schedule a site visit.' : "I'm interested in this property. Please share more details.");
    try {
      await logLead(kind, { name, phone, email, message: text, propertyId: p.id });
      setEnquiries([{ id: p.id, title: p.title, kind, msg: text, at: Date.now() }, ...enquiries]);
      openWhatsApp([kind === 'viewing' ? '*Viewing request — Eeloka Realty*' : '*New enquiry — Eeloka Realty*', '', `Property: ${p.title}`, `Location: ${p.loc}`, `Price: ${fmtINR(p.price)}${p.purpose === 'rent' ? '/month' : ''}`, '', `Name: ${name}`, `Phone: ${phone}`, email ? `Email: ${email}` : '', '', text].filter((x) => x !== '').join('\n'));
      toast(kind === 'viewing' ? 'Viewing request sent — our team will call you' : 'Enquiry sent — our team will be in touch');
    } catch (e) { setFormErr(e.message); }
    setSending(false);
  };
  const shareText = `${p.title} — ${fmtINR(p.price)}${p.purpose === 'rent' ? '/month' : ''} — ${p.loc}. ${window.location.href}`;
  const copy = (t, m) => navigator.clipboard?.writeText(t).then(() => toast(m), () => toast('Couldn’t copy — select the text manually'));

  return (
    <div className="detail-page">
      <div className={`detail-gallery${imgs.length < 3 ? ' single' : ''}`}>
        {imgs.slice(0, imgs.length < 3 ? 1 : 3).map((src, i) => (
          <button key={i} className={`dg-cell${i === 0 ? ' detail-gallery-main' : ''}`} onClick={() => setLb(i)} aria-label={`Open photo ${i + 1} of ${imgs.length}`}>
            <Img src={src} alt={`${p.title} photo ${i + 1}`} loading="eager" />
          </button>
        ))}
        <button className="dg-all" onClick={() => setLb(0)}>{imgs.length > 1 ? `View all ${imgs.length} photos` : 'View photo'}</button>
      </div>

      <div className="detail-content">
        <div>
          <Reveal className="detail-head">
            <div className="detail-breadcrumb"><Link to="/">Home</Link> / <Link to={`/search?purpose=${p.purpose}`}>{p.purpose === 'rent' ? 'Rentals' : 'Properties for sale'}</Link> / <span>{p.title}</span></div>
            <div className="detail-title-row">
              <h1 className="detail-title">{p.title}</h1>
              <div className="detail-actions">
                <motion.button whileTap={{ scale: 0.85 }} className={`d-act-btn${sv ? ' saved' : ''}`} onClick={() => toggleSave(p.id)} title="Save" aria-label="Save property" aria-pressed={sv}><IHeart size={18} /></motion.button>
                <button className="d-act-btn" onClick={() => setShare(true)} title="Share" aria-label="Share property"><IShare size={18} /></button>
                <button className={`d-act-btn${cm ? ' on' : ''}`} onClick={() => toggleCompare(p.id)} title="Compare" aria-label="Add to compare" aria-pressed={cm}><ICompare size={18} /></button>
              </div>
            </div>
            <a className="detail-loc" href="#location"><IPin />{p.loc}</a>
            <div className="detail-price">{fmtINR(p.price)}{p.purpose === 'rent' && <span> / month</span>}{rate && <span className="ppsf">₹{rate.toLocaleString('en-IN')}/sq ft</span>}</div>
            <div className="detail-badges"><span className={`d-badge ${sold ? 'sold' : 'verified'}`}>✓ {sold ? (p.purpose === 'rent' ? 'Rented out' : 'Sold') : p.badge}</span><span className="d-badge fresh">⏱ Recently confirmed</span>{p.isNewLaunch && <span className="d-badge new">New launch</span>}</div>
          </Reveal>

          <Reveal className="detail-section"><h3>Property facts</h3>
            <div className="detail-facts">
              {[['Type', p.type], p.beds > 0 && ['Bedrooms', p.beds], ['Bathrooms', p.baths], ['Size', areaText(p)], ['Purpose', p.purpose === 'sale' ? 'For Sale' : 'For Rent'], ['Builder / owner', p.dev]].filter(Boolean).map(([l, v]) => (
                <div className="d-fact" key={l}><div className="d-fact-label">{l}</div><div className="d-fact-value">{v}</div></div>
              ))}
            </div>
          </Reveal>
          <Reveal className="detail-section"><h3>Description</h3><div className="detail-desc">{p.desc}</div></Reveal>
          {p.amenities?.length > 0 && <Reveal className="detail-section"><h3>Amenities &amp; features</h3><div className="detail-amenities">{p.amenities.map((a) => <div className="d-amenity" key={a}><ICheck size={18} />{a}</div>)}</div></Reveal>}
          {p.purpose === 'sale' && <Reveal className="detail-section"><h3><ICalc size={18} /> EMI calculator</h3><Emi price={p.price} /></Reveal>}

          <Reveal className="detail-section" id="location">
            <div className="loc-head"><h3>Location</h3><div className="loc-addr"><IPin />{p.title}, {p.loc}</div></div>
            <div className="gmap-wrap"><iframe title={`Map of ${p.title}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="gmap-frame"
              src={`https://maps.google.com/maps?q=${p.location ? `${p.location.lat},${p.location.lng}` : encodeURIComponent(p.loc)}&z=15&output=embed`} /></div>
            <div className="loc-actions">
              <a className="loc-btn primary" href={mapsDir(p)} target="_blank" rel="noopener"><IDir /> Get directions</a>
              <a className="loc-btn" href={mapsView(p)} target="_blank" rel="noopener"><IExternal /> Open in Google Maps</a>
              <button className="loc-btn" onClick={() => copy(`${p.title}, ${p.loc}`, 'Address copied')}><ICopy /> Copy address</button>
            </div>
          </Reveal>

          <Reveal className="detail-section"><h3>Verification details</h3>
            <div className="verify-box">
              <div className="verify-title"><IShield size={20} style={{ color: 'var(--success)' }} /><strong>This listing has been verified</strong></div>
              <p><strong>What was checked:</strong> publisher identity confirmed, listing content reviewed for accuracy, and property details cross-referenced with available records. Verification does not guarantee ownership or legal title.</p>
              <button className="report-link" onClick={() => setReport(true)}><IFlag /> Report this listing</button>
            </div>
          </Reveal>
        </div>

        <div>
          <div className="sidebar-card">
            <div className="sidebar-agent"><div className="sa-avatar">{initials(p.agent?.name)}</div><div className="sa-name">{p.agent?.name}</div><div className="sa-company">{p.agent?.company}</div><div className="sa-verified">✓ Verified professional</div></div>
            <div className="sidebar-enq">
              <h4>{sold ? 'Ask about similar homes' : 'Send an enquiry'}</h4>
              {[['name', 'Your name', 'text', 'name'], ['email', 'Email address', 'email', 'email'], ['phone', 'Phone number', 'tel', 'tel']].map(([k, ph, type, ac]) => (
                <input key={k} className="enq-input" type={type} placeholder={ph} aria-label={ph} autoComplete={ac} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
              ))}
              <textarea className="enq-input enq-textarea" aria-label="Message" placeholder="I'm interested in this property. Please share more details…" value={form.msg} onChange={(e) => setForm({ ...form, msg: e.target.value })} />
              {formErr && <div className="enq-error" role="alert">{formErr}</div>}
              <button className="enq-submit" disabled={sending} onClick={() => send('enquiry')}><IWhatsApp /> {sending ? 'Sending…' : 'Send enquiry'}</button>
              <div className="enq-or">or</div>
              <button className="enq-alt" disabled={sending} onClick={() => send('viewing')}>Request a site visit</button>
              <a className="enq-call" href={`tel:+${whatsapp}`} onClick={() => logLead('call', { propertyId: p.id }).catch(() => {})}>Call +{whatsapp.slice(0, 2)} {whatsapp.slice(2, 7)} {whatsapp.slice(7)}</a>
            </div>
          </div>
        </div>
      </div>

      {data.similar?.length > 0 && (
        <div className="similar">
          <div className="similar-head"><h2>Similar properties</h2><Link className="link-btn" to={`/search?purpose=${p.purpose}&types=${p.type}`}>See all</Link></div>
          <div className="prop-grid">{data.similar.map((s, i) => <PropertyCard key={s.id} p={s} index={i} />)}</div>
        </div>
      )}

      {lb !== null && <Lightbox images={imgs} index={lb} onClose={() => setLb(null)} title={p.title} />}

      <Modal open={share} onClose={() => setShare(false)} size="sm" label="Share property">
        <h3 className="modal-title">Share this property</h3><p className="modal-sub">{p.title} · {fmtINR(p.price)}</p>
        <div className="share-grid">
          <a className="share-opt wa" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener" onClick={() => setShare(false)}><IWhatsApp /><span>WhatsApp</span></a>
          <a className="share-opt" href={`mailto:?subject=${encodeURIComponent(p.title)}&body=${encodeURIComponent(shareText)}`} onClick={() => setShare(false)}><IMail /><span>Email</span></a>
          <button className="share-opt" onClick={() => { copy(window.location.href, 'Link copied'); setShare(false); }}><ICopy size={18} /><span>Copy link</span></button>
          {navigator.share && <button className="share-opt" onClick={() => { navigator.share({ title: p.title, text: shareText, url: window.location.href }).catch(() => {}); setShare(false); }}><IShare size={18} /><span>More…</span></button>}
        </div>
      </Modal>

      <ReportModal open={report} onClose={() => setReport(false)} property={p} />
      <WhatsAppFab property={p} />
    </div>
  );
}

function ReportModal({ open, onClose, property }) {
  const { toast } = useApp();
  const reasons = ['Wrong price or details', 'Property not available', 'Suspected fraud', 'Photos are misleading', 'Other'];
  const [reason, setReason] = useState(reasons[0]);
  const [details, setDetails] = useState('');
  const [err, setErr] = useState('');
  const submit = async () => {
    try { await api('/reports', { method: 'POST', body: { propertyId: property.id, reason, details } }); toast('Thanks — our team will review this listing'); onClose(); setDetails(''); }
    catch (e) { setErr(e.message); }
  };
  return (
    <Modal open={open} onClose={onClose} size="sm" label="Report listing">
      <h3 className="modal-title">Report this listing</h3><p className="modal-sub">{property.title}</p>
      <div className="report-opts" role="radiogroup">{reasons.map((r) => <label className="radio-row" key={r}><input type="radio" name="rep" checked={reason === r} onChange={() => setReason(r)} /> {r}</label>)}</div>
      <textarea className="enq-input enq-textarea" placeholder="Anything else we should know? (optional)" aria-label="Details" value={details} onChange={(e) => setDetails(e.target.value)} />
      {err && <div className="enq-error" role="alert">{err}</div>}
      <button className="btn-gold full" onClick={submit}>Send report</button>
    </Modal>
  );
}
