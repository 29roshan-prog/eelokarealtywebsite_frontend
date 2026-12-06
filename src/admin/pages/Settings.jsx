import { useState } from 'react';
import { useAdmin } from '../context.jsx';
import { IX } from '../../shared/icons.jsx';

export default function Settings() {
  const { call, settings, setSettings, toast, exportCsv, refresh } = useAdmin();
  const [wa, setWa] = useState(settings?.whatsapp || '');
  const [waErr, setWaErr] = useState('');
  const [agent, setAgent] = useState('');
  if (!settings) return <div className="set-grid"><div className="acard skeleton" style={{ minHeight: 160 }} /></div>;
  const save = async (body, msg) => {
    try { const r = await call('/settings', { method: 'PUT', body }); setSettings(r.settings); toast(msg); return true; }
    catch (e) { toast(e.message); return false; }
  };
  const saveWa = async () => {
    const d = wa.replace(/\D/g, '');
    if (d.length < 10 || d.length > 13) { setWaErr('Enter the number with country code, e.g. 919591188666.'); return; }
    setWaErr(''); await save({ whatsapp: d }, 'WhatsApp number saved — the website uses it now');
  };
  const addAgent = async () => {
    const v = agent.trim();
    if (!v) return;
    if (settings.agents.includes(v)) { toast('Already in the team'); return; }
    if (await save({ agents: [...settings.agents, v] }, `${v} added`)) setAgent('');
  };
  const clearSamples = async () => {
    if (!window.confirm('Remove all sample leads and submissions? Real data is not touched.')) return;
    try { const r = await call('/samples/clear', { method: 'POST' }); toast(`Removed ${r.removed} sample records`); refresh(); } catch (e) { toast(e.message); }
  };
  return (
    <div className="set-grid">
      <section className="acard"><div className="acard-h"><h3>Enquiry WhatsApp number</h3></div>
        <p className="muted">Enquiries, site visit requests, reports and the floating WhatsApp button on the website open a chat with this number.</p>
        <div className="set-row"><span className="pre">+</span><input aria-label="WhatsApp number" value={wa} inputMode="numeric" onChange={(e) => setWa(e.target.value)} /><button className="btn-gold sm" onClick={saveWa}>Save</button></div>
        {waErr && <div className="ferr">{waErr}</div>}</section>
      <section className="acard"><div className="acard-h"><h3>Team &amp; agents</h3></div>
        <p className="muted">Used when you assign leads and approved listings.</p>
        <div className="chips">{settings.agents.map((a) => <span key={a} className="chip static">{a}<button onClick={() => save({ agents: settings.agents.filter((x) => x !== a) }, `${a} removed`)} aria-label={`Remove ${a}`}><IX /></button></span>)}</div>
        <div className="set-row"><input aria-label="New agent name" placeholder="Agent name" value={agent} onChange={(e) => setAgent(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addAgent()} /><button className="btn-ghost sm" onClick={addAgent}>Add</button></div></section>
      <section className="acard"><div className="acard-h"><h3>Notifications</h3></div>
        <label className="switch"><input type="checkbox" checked={settings.notifyLister !== false} onChange={(e) => save({ notifyLister: e.target.checked }, 'Saved')} /><span /> Offer to message listers on WhatsApp when you approve, reject or request changes</label></section>
      <section className="acard"><div className="acard-h"><h3>Sample data</h3></div>
        <p className="muted">If you ran <code>npm run seed:samples</code>, example leads and submissions are marked “Sample”. Remove them before going live.</p>
        <button className="btn-ghost sm" onClick={clearSamples}>Remove sample data</button></section>
      <section className="acard"><div className="acard-h"><h3>Export</h3></div>
        <p className="muted">Download spreadsheets (CSV) to share or import into another tool.</p>
        <div className="form-actions">{['leads', 'properties', 'submissions', 'listers'].map((k) => <button key={k} className="btn-ghost sm" onClick={() => exportCsv(k)}>{k[0].toUpperCase() + k.slice(1)}</button>)}</div></section>
      <section className="acard"><div className="acard-h"><h3>Where data is stored</h3></div>
        <p className="muted">Everything is saved in your MongoDB database (see <code>MONGO_URI</code> in <code>server/.env</code>). Uploaded photos are in <code>server/uploads</code> — back up both.</p></section>
    </div>
  );
}
