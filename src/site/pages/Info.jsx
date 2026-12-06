import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext.jsx';

function Shell({ title, children }) {
  return (
    <div className="legal-page">
      <motion.div className="legal-header" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><h1>{title}</h1></motion.div>
      <div className="legal-content">{children}</div>
    </div>
  );
}

export function Help() {
  const { hash } = useLocation();
  const { whatsapp, logLead } = useApp();
  useEffect(() => { if (hash) setTimeout(() => document.getElementById(`help-${hash.slice(1)}`)?.scrollIntoView({ behavior: 'smooth' }), 80); }, [hash]);
  const wa = `https://wa.me/${whatsapp}`;
  return (
    <Shell title="Help centre">
      <h2 id="help-about">About Eeloka</h2>
      <p>Eeloka Realty is a property marketplace built on verification and transparency. Every listing shows exactly what we checked, so buyers, tenants, owners and builders can deal with confidence. <em>Excellence Envisioned.</em></p>
      <h2 id="help-faq">Frequently asked questions</h2>
      <p><strong>How do I search for properties?</strong><br />Use the search bar on the home page, then narrow results by budget, bedrooms, property type and builder. Switch to the map view to see results by area.</p>
      <p><strong>How do I save a property?</strong><br />Tap the heart on any property. Saved homes appear under My Account, and sync across devices when you sign in.</p>
      <p><strong>How do I list my property?</strong><br />Tap “Post Property FREE” and follow the six steps. Our team verifies every listing before it goes live, usually within 24 hours.</p>
      <p><strong>What does “Verified” mean?</strong><br />Each listing explains exactly what was checked — the lister’s identity, the listing details and the photos.</p>
      <p><strong>How do I contact an agent?</strong><br />Send an enquiry or request a site visit on the property page. Our team replies by phone or WhatsApp.</p>
      <p><strong>How do I report a suspicious listing?</strong><br />Use “Report this listing” on the property page. Our moderation team reviews every report.</p>
      <h2 id="help-careers">Careers</h2>
      <p>We’re growing our sales, verification and technology teams in Bangalore. Send your CV on <a href={`${wa}?text=${encodeURIComponent("Hi Eeloka, I'd like to apply for a role.")}`} target="_blank" rel="noopener">WhatsApp</a> with the role you’re interested in.</p>
      <h2 id="help-contact">Contact us</h2>
      <p>Email: support@eeloka.com<br />Phone: <a href={`tel:+${whatsapp}`} onClick={() => logLead('call').catch(() => {})}>+{whatsapp}</a><br />WhatsApp: <a href={wa} target="_blank" rel="noopener" onClick={() => logLead('whatsapp').catch(() => {})}>+{whatsapp}</a></p>
      <p>Office hours: Monday – Saturday, 9:00 AM – 7:00 PM IST</p>
    </Shell>
  );
}

const LEGAL = {
  terms: ['Terms of service', [['Using Eeloka', 'By using this website you agree to these terms. Listings are provided by owners, agents and builders; Eeloka verifies specific details as described on each listing but does not guarantee ownership or title.'], ['Listing your property', 'You confirm that you have the right to list the property and that the details and photos you submit are accurate. We may edit, decline or remove listings that break these rules.'], ['Enquiries', 'When you send an enquiry, we share your contact details with our team and the listing’s agent so they can respond.']]],
  privacy: ['Privacy policy', [['What we collect', 'Your name, phone, email and messages when you enquire, list a property or create an account, and basic usage data such as which page you came from.'], ['How we use it', 'To respond to enquiries, verify listings and improve the service. We never sell your personal data.'], ['Your rights', 'You can access, correct or delete your data. Contact privacy@eeloka.com.']]],
  cookies: ['Cookie policy', [['What we store', 'Eeloka stores small pieces of data in your browser to remember saved properties, compare lists and your sign-in. We don’t use advertising cookies.'], ['Managing storage', 'Clearing your browser’s site data removes these items. You’ll need to sign in again.']]],
};
export function Legal({ kind }) {
  const [title, sections] = LEGAL[kind];
  return <Shell title={title}>{sections.map(([h, t]) => <div key={h}><h2>{h}</h2><p>{t}</p></div>)}<p className="muted">Last updated December 2026.</p></Shell>;
}

export function NotFound() {
  return (
    <div className="nf">
      <motion.div className="nf-num" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>404</motion.div>
      <h1>This page has moved out</h1><p>The address may be wrong, or the listing is no longer available.</p>
      <div className="form-actions center"><Link className="btn-gold" to="/">Go home</Link><Link className="btn-ghost" to="/search">Browse properties</Link></div>
    </div>
  );
}
