import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../../shared/api.js';
import { fmtINR, when, digits, isEmail, initials } from '../../shared/format.js';
import RichSelect from '../../shared/RichSelect.jsx';
import { IHome } from '../../shared/icons.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { useApp } from '../context/AppContext.jsx';

const TABS = [['saved', 'Saved properties'], ['searches', 'Saved searches'], ['enquiries', 'Enquiries'], ['visits', 'Site visits'], ['listings', 'My listings'], ['profile', 'Profile']];
const INTENTS = ['Search for properties (Buyer / Renter)', 'List my property (Owner)', 'Work as an Agent / Broker', 'List as a Developer / Builder'];
const STATUS = { pending: ['Under review', 'amber'], changes: ['Changes requested', 'blue'], approved: ['Live', 'green'], rejected: ['Not approved', 'red'] };

const Empty = ({ title, text, to, cta }) => <div className="empty-state"><IHome size={34} /><h3>{title}</h3><p>{text}</p><Link className="btn-gold" to={to}>{cta}</Link></div>;

export default function Account() {
  const { tab = 'saved' } = useParams();
  const navigate = useNavigate();
  const app = useApp();
  const { user, saved, searches, setSearches, enquiries, myListings, signOut } = app;
  const [savedProps, setSavedProps] = useState([]);
  const [statuses, setStatuses] = useState({});
  useEffect(() => { if (tab === 'saved' && saved.length) api('/properties/batch', { method: 'POST', body: { ids: saved } }).then((r) => setSavedProps(r.items)).catch(() => {}); }, [tab, saved]);
  useEffect(() => {
    if (tab !== 'listings' || !myListings.length) return;
    api(`/submissions/status?refs=${myListings.map((l) => l.ref).join(',')}`).then((r) => setStatuses(Object.fromEntries(r.items.map((x) => [x.ref, x])))).catch(() => {});
  }, [tab, myListings]);
  const current = TABS.find((t) => t[0] === tab) || TABS[0];
  const go = (t) => navigate(`/account/${t}`);

  let body;
  if (current[0] === 'saved') body = saved.length ? <div className="prop-grid">{savedProps.filter((p) => saved.includes(p.id)).map((p, i) => <PropertyCard key={p.id} p={p} index={i} />)}</div>
    : <Empty title="No saved properties yet" text="Tap the heart on any property to save it here." to="/search" cta="Browse properties" />;
  else if (current[0] === 'searches') body = searches.length ? (
    <div className="acc-list">{searches.map((s, i) => (
      <div className="acc-row" key={s.label}><div><strong>{s.label}</strong><span>Saved {when(s.at)}</span></div>
        <div className="acc-row-btns"><Link className="btn-sm" to={`/search?${s.qs}`}>Run search</Link><button className="btn-sm ghost" onClick={() => setSearches(searches.filter((_, k) => k !== i))}>Delete</button></div></div>))}</div>
  ) : <Empty title="No saved searches" text="Set filters on the search page and tap “Save search”." to="/search" cta="Start a search" />;
  else if (current[0] === 'enquiries' || current[0] === 'visits') {
    const L = enquiries.filter((e) => (current[0] === 'visits') === (e.kind === 'viewing'));
    body = L.length ? (
      <div className="acc-list">{L.map((e) => (
        <div className="acc-row" key={e.at}><div><strong>{e.title}</strong><span>{when(e.at)}{e.msg ? ` · “${e.msg.slice(0, 60)}”` : ''}</span></div>
          <div className="acc-row-btns"><Link className="btn-sm" to={`/property/${e.id}`}>View property</Link><button className="btn-sm ghost" onClick={() => app.openWhatsApp(`Hi Eeloka, following up on my ${e.kind === 'viewing' ? 'site visit request' : 'enquiry'} for ${e.title}.`)}>Follow up</button></div></div>))}</div>
    ) : <Empty title={current[0] === 'visits' ? 'No site visits requested' : 'No enquiries yet'} text={current[0] === 'visits' ? 'Use “Request a site visit” on any property page.' : 'Send an enquiry from any property page and it will appear here.'} to="/search" cta="Browse properties" />;
  } else if (current[0] === 'listings') body = myListings.length ? (
    <>
      <div className="acc-list">{myListings.map((l) => { const st = statuses[l.ref]; const [label, color] = st ? (st.status === 'approved' && st.propertyStatus === 'sold' ? ['Sold', 'gray'] : STATUS[st.status]) : ['Under review', 'amber']; return (
        <div className="acc-row" key={l.ref}><div><strong>{l.title} <em className={`st-pill st-${color}`}><i />{label}</em></strong><span>{l.purpose} · {fmtINR(l.price)}{l.purpose === 'For Rent' ? '/month' : ''} · submitted {when(l.at)} · ref {l.ref}</span></div>
          <div className="acc-row-btns">{st?.propertyId && <Link className="btn-sm" to={`/property/${st.propertyId}`}>View live listing</Link>}</div></div>); })}</div>
      <Link className="btn-gold" style={{ marginTop: 20 }} to="/post-property">Post another property</Link>
    </>
  ) : <Empty title="No listings yet" text="Post your property free and track its approval here." to="/post-property" cta="Post property FREE" />;
  else body = <Profile />;

  return (
    <div className="account-page">
      <div className="account-layout">
        <aside className="account-sidebar">
          <div className="as-user"><div className="as-avatar">{user ? initials(user.name) : 'G'}</div><div className="as-name">{user ? user.name : 'Guest'}</div><div className="as-email">{user ? user.email : 'Saved on this device'}</div>
            {!user && <div className="as-auth"><Link className="btn-sm" to="/login">Sign in</Link><Link className="btn-sm ghost" to="/register">Create account</Link></div>}</div>
          <nav className="account-nav" aria-label="Account">
            {TABS.map(([k, l]) => <Link key={k} to={`/account/${k}`} className={current[0] === k ? 'active' : ''} aria-current={current[0] === k ? 'page' : undefined}>{l}</Link>)}
            {user && <button className="acc-signout" onClick={() => { signOut(); navigate('/'); }}>Sign out</button>}
          </nav>
        </aside>
        <div className="account-content">
          <div className="acc-tabs-m chips">{TABS.map(([k, l]) => <button key={k} className={`chip${current[0] === k ? ' on' : ''}`} onClick={() => go(k)}>{l}</button>)}</div>
          <motion.div key={current[0]} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <h2>{current[1]}</h2>{body}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Profile() {
  const { user, setUser, token, toast } = useApp();
  const [f, setF] = useState({ name: user?.name || '', phone: user?.phone || '', email: user?.email || '', intent: user?.intent || INTENTS[0] });
  const [err, setErr] = useState({});
  if (!user) return <Empty title="Sign in to manage your profile" text="Your account keeps saved homes and enquiries in sync across devices." to="/login" cta="Sign in" />;
  const save = async () => {
    const x = {};
    if (!f.name.trim()) x.name = 'Enter your name.';
    if (f.phone && digits(f.phone).length < 10) x.phone = 'Enter a valid 10-digit phone number.';
    setErr(x); if (Object.keys(x).length) return;
    try { const r = await api('/auth/me', { method: 'PUT', token, body: { name: f.name, phone: f.phone, intent: f.intent } }); setUser(r.user); toast('Profile saved'); }
    catch (e) { setErr({ form: e.message }); }
  };
  return (
    <div className="glass-form">
      <div className="srow">
        <div className="sfield"><label htmlFor="pf-name">Full name</label><input id="pf-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={err.name ? 'invalid' : ''} />{err.name && <div className="ferr">{err.name}</div>}</div>
        <div className="sfield"><label htmlFor="pf-phone">Phone</label><input id="pf-phone" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className={err.phone ? 'invalid' : ''} />{err.phone && <div className="ferr">{err.phone}</div>}</div>
      </div>
      <div className="srow">
        <div className="sfield"><label htmlFor="pf-email">Email</label><input id="pf-email" type="email" value={f.email} disabled title="Contact us to change your email" /></div>
        <div className="sfield"><label htmlFor="pf-role">I want to</label><RichSelect id="pf-role" block value={f.intent} onChange={(v) => setF({ ...f, intent: v })} options={INTENTS} /></div>
      </div>
      {err.form && <div className="enq-error" role="alert">{err.form}</div>}
      <div className="form-actions"><button className="btn-gold" onClick={save}>Save changes</button></div>
    </div>
  );
}
