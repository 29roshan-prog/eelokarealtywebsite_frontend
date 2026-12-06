import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../../shared/api.js';
import { fmtINR, digits, isEmail } from '../../shared/format.js';
import { trackFields } from '../../shared/track.js';
import RichSelect from '../../shared/RichSelect.jsx';
import { ICheck, IX, IWhatsApp } from '../../shared/icons.jsx';
import { useApp } from '../context/AppContext.jsx';

const STEPS = [
  { t: 'Listing purpose', s: 'What would you like to do with your property?', f: [
    ['purpose', 'Purpose', 'select', ['For Sale', 'For Rent']], ['category', 'Property category', 'select', ['Residential', 'Commercial', 'Land / Plot', 'New Build / Project']],
    ['ptype', 'Property type', 'select', ['Apartment', 'Villa / House', 'Plot', 'Office Space', 'Shop / Retail']], ['city', 'City', 'select', ['Bangalore', 'Mysuru', 'Chennai', 'Hyderabad', 'Mumbai', 'Pune', 'Other']]] },
  { t: 'Location', s: 'Where is the property?', f: [
    ['locality', 'Locality / area*', 'text', 'e.g. Whitefield'], ['project', 'Project or society name', 'text', 'e.g. Prestige Lakeside Habitat'],
    ['address', 'Street address', 'textarea', 'House / flat number, street, landmark'], ['pincode', 'PIN code', 'text', '6 digits']] },
  { t: 'Property details', s: 'Tell buyers what they’ll get.', f: [
    ['beds', 'Bedrooms', 'select', ['1', '2', '3', '4', '5+', 'Not applicable']], ['baths', 'Bathrooms', 'select', ['1', '2', '3', '4+']], ['area', 'Built-up area (sq ft)*', 'number', 'e.g. 1250'],
    ['furnish', 'Furnishing', 'select', ['Unfurnished', 'Semi-furnished', 'Fully furnished']], ['floor', 'Floor', 'text', 'e.g. 5 of 14'], ['availability', 'Availability', 'select', ['Ready to move', 'Under construction']]] },
  { t: 'Price', s: 'Set a price that matches similar homes nearby.', f: [
    ['price', 'Expected price (₹)*', 'number', 'For rent, enter the monthly rent'], ['maintenance', 'Monthly maintenance (₹)', 'number', 'Optional'], ['negotiable', 'Price is negotiable', 'check'], ['availableFrom', 'Available from', 'date', '']] },
  { t: 'Photos & description', s: 'Listings with clear photos and a good description get more enquiries.', f: [
    ['photos', 'Photos', 'file'], ['desc', 'Description*', 'textarea', 'Describe the layout, views, nearby schools, offices and transport (at least 30 characters)'],
    ['amenities', 'Amenities', 'chips', ['Parking', 'Lift', 'Power backup', 'Security', 'Gym', 'Swimming pool', 'Clubhouse', 'Garden', 'Gas pipeline', 'Pet friendly']]] },
  { t: 'Contact & review', s: 'Check everything, then send it to our team for verification.', f: [
    ['cname', 'Your name*', 'text', ''], ['cphone', 'Phone*', 'tel', '10-digit mobile'], ['cemail', 'Email', 'email', ''], ['crole', 'You are', 'select', ['Owner', 'Agent / Broker', 'Builder / Developer']]] },
];

const initial = (builder, user) => {
  const d = { amenities: [] };
  STEPS.forEach((s) => s.f.forEach(([k, , type, o]) => { if (type === 'select') d[k] = o[0]; }));
  if (builder) { d.category = 'New Build / Project'; d.crole = 'Builder / Developer'; }
  if (user) { d.cname = user.name || ''; d.cphone = user.phone || ''; d.cemail = user.email || ''; }
  return d;
};

export default function PostProperty() {
  const [sp] = useSearchParams();
  const builder = sp.get('mode') === 'builder';
  const { user, myListings, setMyListings, openWhatsApp, toast } = useApp();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [d, setD] = useState(() => initial(builder, user));
  const [files, setFiles] = useState([]);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [serverErr, setServerErr] = useState('');
  const card = useRef(null);
  useEffect(() => { setD(initial(builder, user)); setStep(0); setDone(null); setFiles([]); }, [builder]);
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), []);
  const set = (k, v) => { setD((x) => ({ ...x, [k]: v })); if (errs[k]) setErrs((e) => ({ ...e, [k]: '' })); };

  const addFiles = (list) => {
    const add = [...list].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= 8 * 1024 * 1024).slice(0, 10 - files.length).map((f) => ({ file: f, url: URL.createObjectURL(f) }));
    if (add.length < list.length) toast('Some photos were skipped — use JPG, PNG or WebP under 8 MB, up to 10.');
    setFiles([...files, ...add]);
  };

  const validate = () => {
    const e = {};
    if (step === 1) { if (!String(d.locality || '').trim()) e.locality = 'Enter the locality or area.'; if (d.pincode && !/^\d{6}$/.test(d.pincode)) e.pincode = 'PIN code should be 6 digits.'; }
    if (step === 2 && !(Number(d.area) > 50)) e.area = 'Enter the area in square feet, e.g. 1250.';
    if (step === 3 && !(Number(d.price) > 0)) e.price = 'Enter the price in rupees, numbers only.';
    if (step === 4 && String(d.desc || '').trim().length < 30) e.desc = 'Write at least 30 characters so buyers know what to expect.';
    if (step === 5) {
      if (!String(d.cname || '').trim()) e.cname = 'Enter your name.';
      if (digits(d.cphone).length < 10) e.cphone = 'Enter a valid 10-digit phone number.';
      if (d.cemail && !isEmail(d.cemail)) e.cemail = 'Enter a valid email.';
    }
    setErrs(e);
    const first = Object.keys(e)[0];
    if (first) setTimeout(() => document.getElementById(`lp-${first}`)?.focus(), 0);
    return !first;
  };
  const go = (n) => { setDir(n > step ? 1 : -1); setStep(n); card.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const next = async () => {
    if (!validate()) return;
    if (step < STEPS.length - 1) { go(step + 1); return; }
    setBusy(true); setServerErr('');
    const form = new FormData();
    Object.entries({ ...d, ...trackFields() }).forEach(([k, v]) => form.append(k, k === 'amenities' ? JSON.stringify(v) : String(v ?? '')));
    files.forEach((f) => form.append('photos', f.file));
    try {
      const r = await api('/submissions', { method: 'POST', form });
      const title = `${d.ptype} in ${d.locality}`;
      setMyListings([{ ref: r.ref, title, purpose: d.purpose, price: Number(d.price), at: Date.now() }, ...myListings]);
      setDone({ ref: r.ref, title });
      toast('Listing submitted for approval');
    } catch (e) { setServerErr(e.message); }
    setBusy(false);
  };

  const sendWa = () => openWhatsApp(['*New property listing — Eeloka Realty*', '', `${d.purpose} · ${d.ptype} (${d.category})`, `Location: ${[d.project, d.locality, d.city].filter(Boolean).join(', ')}`,
    `Details: ${d.beds} bed · ${d.baths} bath · ${d.area} sq ft · ${d.furnish}`, `Price: ${fmtINR(d.price)}${d.purpose === 'For Rent' ? '/month' : ''}${d.negotiable ? ' (negotiable)' : ''}`,
    `Reference: ${done?.ref}`, '', `Contact: ${d.cname} (${d.crole}) · ${d.cphone}`].join('\n'));

  const S = STEPS[step];
  const field = ([k, label, type, o]) => {
    const id = `lp-${k}`, err = errs[k];
    if (type === 'select') return <div className="sfield" key={k}><label htmlFor={id}>{label}</label><RichSelect id={id} block value={d[k]} onChange={(v) => set(k, v)} options={o} /></div>;
    if (type === 'textarea') return <div className="sfield full" key={k}><label htmlFor={id}>{label}</label><textarea id={id} rows={4} placeholder={o} value={d[k] || ''} onChange={(e) => set(k, e.target.value)} className={err ? 'invalid' : ''} />{err && <div className="ferr">{err}</div>}</div>;
    if (type === 'check') return <div className="sfield" key={k}><label className="fp-check"><input type="checkbox" id={id} checked={!!d[k]} onChange={(e) => set(k, e.target.checked)} /> {label}</label></div>;
    if (type === 'file') return (
      <div className="sfield full" key={k}><label htmlFor={id}>{label}</label>
        <label className="drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
          <input type="file" id={id} accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          <span>Drop photos here or tap to add</span><small>JPG, PNG or WebP · up to 10 photos, 8 MB each</small>
        </label>
        {files.length > 0 && <div className="thumbs">{files.map((f, i) => (
          <motion.div layout className="thumb" key={f.url} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <img src={f.url} alt={`Photo ${i + 1}`} />{i === 0 && <em className="cover">Cover</em>}
            <button onClick={() => { URL.revokeObjectURL(f.url); setFiles(files.filter((x) => x !== f)); }} aria-label={`Remove photo ${i + 1}`}><IX /></button>
          </motion.div>))}</div>}
      </div>);
    if (type === 'chips') return (
      <div className="sfield full" key={k}><label>{label}</label><div className="chips">{o.map((x) => { const on = d.amenities.includes(x); return (
        <button type="button" key={x} className={`chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => set('amenities', on ? d.amenities.filter((a) => a !== x) : [...d.amenities, x])}>{x}</button>); })}</div></div>);
    return <div className="sfield" key={k}><label htmlFor={id}>{label}</label><input id={id} type={type} placeholder={o} value={d[k] || ''} onChange={(e) => set(k, e.target.value)} className={err ? 'invalid' : ''} inputMode={type === 'number' ? 'numeric' : undefined} />{err && <div className="ferr">{err}</div>}</div>;
  };

  return (
    <div className="list-page">
      <div className="list-header">
        <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>{builder ? 'List your project' : 'Post your property'}</motion.h1>
        <p>{builder ? 'Showcase your project to verified buyers across Bangalore — free' : 'List for free and reach verified buyers and tenants. Our team approves every listing.'}</p>
      </div>
      <div className="list-stepper" ref={card}>
        <div className="stepper-progress">
          {STEPS.map((x, i) => <div key={x.t} className={`stepper-step${done || i < step ? ' done' : i === step ? ' cur' : ''}`} title={x.t} />)}
          {!done && <div className="stepper-label">Step {step + 1} of {STEPS.length} · {S.t}</div>}
        </div>
        <div className="stepper-card">
          {done ? (
            <motion.div className="lp-done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
              <motion.div className="lp-done-ic" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.15 }}><ICheck size={34} /></motion.div>
              <h3>Submitted for approval</h3>
              <p>Your listing <strong>{done.title}</strong> is with our team for verification (reference <strong>{done.ref}</strong>). Once approved it goes live — usually within 24 hours. Track it under My Account › My Listings.</p>
              <div className="form-actions center">
                <button className="btn-gold" onClick={sendWa}><IWhatsApp /> Also send on WhatsApp</button>
                <button className="btn-ghost" onClick={() => { setD(initial(builder, user)); setFiles([]); setDone(null); setStep(0); }}>Post another property</button>
                <Link className="btn-ghost" to="/account/listings">Go to My Listings</Link>
              </div>
            </motion.div>
          ) : (
            <>
              <motion.div key={step} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.28 }}>
                <h3>{S.t}</h3><p className="sub">{S.s}</p>
                <div className="lp-grid">{S.f.map(field)}</div>
                {step === STEPS.length - 1 && (
                  <div className="lp-summary"><h4>Your listing</h4>
                    <dl>{[['Purpose', d.purpose], ['Type', `${d.ptype} · ${d.category}`], ['Location', [d.project, d.locality, d.city].filter(Boolean).join(', ')],
                      ['Details', [d.beds !== 'Not applicable' && `${d.beds} bed`, `${d.baths} bath`, d.area && `${d.area} sq ft`, d.furnish].filter(Boolean).join(' · ')],
                      ['Price', d.price ? `${fmtINR(d.price)}${d.purpose === 'For Rent' ? '/month' : ''}${d.negotiable ? ' (negotiable)' : ''}` : '—'], ['Photos', `${files.length} added`], ['Amenities', d.amenities.join(', ') || '—']]
                      .map(([a, b]) => <div key={a} style={{ display: 'contents' }}><dt>{a}</dt><dd>{b || '—'}</dd></div>)}</dl>
                    <button className="link-btn" onClick={() => go(0)}>Edit from the start</button>
                  </div>
                )}
                {serverErr && <div className="enq-error" role="alert">{serverErr}</div>}
                <div className="stepper-actions">
                  {step > 0 ? <button className="stepper-prev" onClick={() => go(step - 1)}>← Back</button> : <div />}
                  <button className="stepper-next" disabled={busy} onClick={next}>{busy ? 'Submitting…' : step === STEPS.length - 1 ? 'Submit for approval' : 'Continue →'}</button>
                </div>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
