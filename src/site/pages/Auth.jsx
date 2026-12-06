import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../../shared/api.js';
import { digits, isEmail } from '../../shared/format.js';
import { trackFields } from '../../shared/track.js';
import RichSelect from '../../shared/RichSelect.jsx';
import { useApp } from '../context/AppContext.jsx';

const INTENTS = ['Search for properties (Buyer / Renter)', 'List my property (Owner)', 'Work as an Agent / Broker', 'List as a Developer / Builder'];

function AuthShell({ title, text, children }) {
  return (
    <div className="auth-page">
      <div className="auth-visual"><motion.div className="auth-vis-content" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <img src="/logo.png" alt="Eeloka Realty" style={{ filter: 'none' }} /><h2>{title}</h2><p>{text}</p></motion.div></div>
      <div className="auth-form-wrap">{children}</div>
    </div>
  );
}
function Field({ id, label, err, children }) {
  return <div className="auth-field"><label htmlFor={id}>{label}</label>{children}{err && <div className="ferr">{err}</div>}</div>;
}

export function Login() {
  const { signIn, toast, openWhatsApp } = useApp();
  const navigate = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (!f.email.trim()) x.email = 'Enter your email or phone number.';
    else if (!isEmail(f.email) && digits(f.email).length < 10) x.email = 'Enter a valid email or 10-digit phone number.';
    if (f.password.length < 6) x.password = 'Password must be at least 6 characters.';
    setErr(x); if (Object.keys(x).length) return;
    setBusy(true);
    try { const r = await api('/auth/login', { method: 'POST', body: f }); signIn(r.token, r.user); toast(`Signed in as ${r.user.name}`); navigate('/account'); }
    catch (e2) { setErr({ form: e2.message }); }
    setBusy(false);
  };
  return (
    <AuthShell title="Welcome back" text="Sign in to see your saved homes, enquiries and listings on any device.">
      <form className="auth-form" noValidate onSubmit={submit}>
        <h2>Sign in</h2><p className="sub">Enter your details to access your account</p>
        <Field id="li-id" label="Email or phone" err={err.email}><input id="li-id" autoComplete="username" value={f.email} className={err.email ? 'invalid' : ''} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@example.com" /></Field>
        <Field id="li-pw" label="Password" err={err.password}><div className="pw-wrap"><input id="li-pw" type={show ? 'text' : 'password'} autoComplete="current-password" value={f.password} className={err.password ? 'invalid' : ''} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder="Your password" />
          <button type="button" className="pw-eye" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div></Field>
        <div className="auth-row"><button type="button" className="link-btn" onClick={() => openWhatsApp('Hi Eeloka, I need help resetting my account password.')}>Forgot password?</button></div>
        {err.form && <div className="enq-error" role="alert">{err.form}</div>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="auth-switch">New to Eeloka? <Link to="/register">Create an account</Link></p>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const [sp] = useSearchParams();
  const { signIn, toast } = useApp();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', intent: sp.get('role') === 'agent' ? INTENTS[2] : INTENTS[0] });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (!f.name.trim()) x.name = 'Enter your full name.';
    if (!isEmail(f.email)) x.email = 'Enter a valid email address.';
    if (digits(f.phone).length < 10) x.phone = 'Enter a valid 10-digit phone number.';
    if (f.password.length < 6) x.password = 'Use at least 6 characters.';
    setErr(x); if (Object.keys(x).length) return;
    setBusy(true);
    try {
      const r = await api('/auth/register', { method: 'POST', body: { ...f, ...trackFields() } });
      signIn(r.token, r.user); toast(`Account created — welcome, ${r.user.name.split(' ')[0]}`);
      navigate(/Owner|Developer/.test(f.intent) ? `/post-property${/Developer/.test(f.intent) ? '?mode=builder' : ''}` : '/account');
    } catch (e2) { setErr({ form: e2.message }); }
    setBusy(false);
  };
  const inp = (k, label, type, ac, ph) => <Field id={`rg-${k}`} label={label} err={err[k]}><input id={`rg-${k}`} type={type} autoComplete={ac} placeholder={ph} value={f[k]} className={err[k] ? 'invalid' : ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Field>;
  return (
    <AuthShell title="Join Eeloka" text="Save homes, track enquiries and list your property — all in one place.">
      <form className="auth-form" noValidate onSubmit={submit}>
        <h2>Create account</h2><p className="sub">Start your property journey</p>
        {inp('name', 'Full name', 'text', 'name', 'Your full name')}{inp('email', 'Email', 'email', 'email', 'you@example.com')}
        {inp('phone', 'Phone', 'tel', 'tel', '+91 XXXXX XXXXX')}{inp('password', 'Password', 'password', 'new-password', 'At least 6 characters')}
        <Field id="rg-role" label="I want to"><RichSelect id="rg-role" block value={f.intent} onChange={(v) => setF({ ...f, intent: v })} options={INTENTS} /></Field>
        {err.form && <div className="enq-error" role="alert">{err.form}</div>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </AuthShell>
  );
}
