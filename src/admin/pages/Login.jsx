import { useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../shared/api.js';
import { useAdmin } from '../context.jsx';

export default function Login() {
  const { setToken, setUser, toast } = useAdmin();
  const [f, setF] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!f.email || !f.password) { setErr('Enter your admin email and password.'); return; }
    setBusy(true); setErr('');
    try { const r = await api('/admin/login', { method: 'POST', body: f }); setToken(r.token); setUser(r.user); toast(`Welcome back, ${r.user.name.split(' ')[0]}`); }
    catch (e2) { setErr(e2.message); }
    setBusy(false);
  };
  return (
    <div className="adm-login">
      <div className="adm-login-orbs" aria-hidden="true"><span /><span /><span /></div>
      <motion.form className="adm-login-card" onSubmit={submit} noValidate initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', damping: 24 }}>
        <div className="adm-login-logo"><img src="/logo.png" alt="Eeloka Realty" /></div>
        <h1>Admin sign in</h1>
        <p>Review listings, manage leads and track where they come from.</p>
        <div className="auth-field"><label htmlFor="al-email">Email</label><input id="al-email" type="email" autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="admin@eeloka.com" /></div>
        <div className="auth-field"><label htmlFor="al-pw">Password</label><div className="pw-wrap"><input id="al-pw" type={show ? 'text' : 'password'} autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          <button type="button" className="pw-eye" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div></div>
        {err && <div className="enq-error" role="alert">{err}</div>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="adm-login-note">The admin login is created by <code>npm run seed</code> from the email and password in <code>server/.env</code>.</p>
      </motion.form>
    </div>
  );
}
