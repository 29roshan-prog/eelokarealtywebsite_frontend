import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { useApp } from '../context/AppContext.jsx';
import { IBell, IUser, IWhatsApp, IX, ISocialX, IInstagram, ILinkedIn } from '../../shared/icons.jsx';
import { NotificationsPanel } from './NotificationsPanel.jsx';

export function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [bell, setBell] = useState(false);
  const home = pathname === '/';
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > (home ? window.innerHeight * 0.6 : 50));
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [home]);
  useEffect(() => { setMenu(false); setBell(false); }, [pathname]);
  const links = [
    ['/search?purpose=sale', 'For Buyers'],
    ['/search?purpose=rent', 'For Tenants'],
    ['/post-property', 'For Owners'],
    ['/post-property?mode=builder', 'For Builders'],
  ];
  return (
    <>
      <nav className={`navbar${home && !scrolled ? ' transparent' : ''}${scrolled ? ' scrolled' : ''}`} aria-label="Main">
        <div className="nav-left">
          <Link className="nav-logo" to="/" aria-label="Eeloka Realty home"><img src="/logo.png" alt="Eeloka Realty" /></Link>
          <div className="nav-links">
            {links.map(([to, label]) => <Link key={label} className="nav-link" to={to}>{label}</Link>)}
            <NavLink className="nav-link" to="/insights">Insights<span className="badge">NEW</span></NavLink>
          </div>
        </div>
        <div className="nav-actions">
          <button className="btn-post" onClick={() => navigate('/post-property')}>Post Property FREE</button>
          <NotificationsPanel open={bell} setOpen={setBell} />
          <button onClick={() => navigate(user ? '/account' : '/login')} title="My account" aria-label="My account"><IUser /></button>
          <button className="mobile-menu-btn" onClick={() => setMenu(true)} aria-label="Open menu"><div className="hamburger"><span /><span /><span /></div></button>
        </div>
      </nav>
      <AnimatePresence>
        {menu && (
          <motion.div className="mobile-nav open" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} aria-label="Menu">
            <button className="mobile-nav-close" onClick={() => setMenu(false)} aria-label="Close menu"><IX size={20} /></button>
            <Link to="/">Home</Link>
            {links.map(([to, label]) => <Link key={label} to={to}>{label}</Link>)}
            <Link to="/insights">Insights</Link>
            <Link to="/post-property" className="mn-cta">Post Property FREE</Link>
            <Link to={user ? '/account' : '/login'}>My Account</Link>
            <Link to="/account/saved">Saved Properties</Link>
            <Link to="/compare">Compare</Link>
            <Link to="/help">Help &amp; Contact</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  return <motion.div id="scroll-progress" style={{ scaleX: x, width: '100%', transformOrigin: '0 50%' }} />;
}

export function Footer() {
  const { logLead, whatsapp } = useApp();
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <img src="/logo.png" alt="Eeloka Realty" style={{ filter: 'none' }} />
          <p>A real estate marketplace built on trust, verification and transparency. Excellence Envisioned.</p>
        </div>
        <div className="footer-col"><h4>Properties</h4>
          <Link to="/search?purpose=sale">Buy</Link><Link to="/search?purpose=rent">Rent</Link><Link to="/search?types=Office">Commercial</Link><Link to="/search?new=1">New Projects</Link>
        </div>
        <div className="footer-col"><h4>How We Help</h4>
          <Link to="/post-property">List Your Property</Link><Link to="/post-property?mode=builder">For Developers</Link><Link to="/register?role=agent">For Agents</Link><Link to="/register?role=agent">For Agencies</Link>
        </div>
        <div className="footer-col"><h4>Company</h4>
          <Link to="/help#about">About Eeloka</Link><Link to="/help#careers">Careers</Link><Link to="/help#faq">Help Centre</Link><Link to="/help#contact">Contact</Link>
        </div>
        <div className="footer-col"><h4>Legal</h4>
          <Link to="/terms">Terms of Service</Link><Link to="/privacy">Privacy Policy</Link><Link to="/cookies">Cookie Policy</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Eeloka Realty. All rights reserved.</span>
        <div className="footer-social">
          <a href="https://x.com/search?q=Eeloka%20Realty" target="_blank" rel="noopener" aria-label="Eeloka Realty on X"><ISocialX /></a>
          <a href="https://www.instagram.com/explore/search/keyword/?q=eeloka%20realty" target="_blank" rel="noopener" aria-label="Eeloka Realty on Instagram"><IInstagram /></a>
          <a href="https://www.linkedin.com/search/results/all/?keywords=Eeloka%20Realty" target="_blank" rel="noopener" aria-label="Eeloka Realty on LinkedIn"><ILinkedIn /></a>
          <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener" aria-label="WhatsApp Eeloka Realty" onClick={() => logLead('whatsapp').catch(() => {})}><IWhatsApp size={16} /></a>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFab({ property }) {
  const { whatsapp, logLead } = useApp();
  return (
    <motion.a className="wa-fab" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(property ? `Hi Eeloka, I'm interested in ${property.title}.` : "Hi Eeloka Realty, I'd like help finding a property.")}`}
      target="_blank" rel="noopener" aria-label="Chat on WhatsApp" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8, type: 'spring' }}
      onClick={() => logLead('whatsapp', property ? { propertyId: property.id } : {}).catch(() => {})}>
      <IWhatsApp size={28} />
    </motion.a>
  );
}
