import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, animate, motion, useInView, useScroll, useTransform } from 'framer-motion';
import { api } from '../../shared/api.js';
import Img from '../../shared/Img.jsx';
import { fmtINR } from '../../shared/format.js';
import { ISearch, IPin, IShield, IDoc, ICircleCheck, IArrowRight } from '../../shared/icons.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { Reveal, SectionHeader, rise, stagger } from '../components/Reveal.jsx';
import { BUILDERS, CATEGORIES, HERO_SLIDES, HERO_STATS, PRO_CARDS, STEPS, TESTIMONIALS, TRUST } from '../data/content.js';

function Counter({ to, suffix }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    const c = animate(0, to, { duration: 2, ease: [0.2, 0.7, 0.2, 1], onUpdate: (x) => setV(Math.floor(x)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{v.toLocaleString('en-IN')}{suffix}</span>;
}

const MODES = { Buy: { purpose: 'sale' }, Rent: { purpose: 'rent' }, Commercial: { types: 'Office' }, 'New Projects': { purpose: 'sale', new: '1' } };

function Hero() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('Buy');
  const [q, setQ] = useState('');
  const [slide, setSlide] = useState(0);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);
  useEffect(() => { const t = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 6000); return () => clearInterval(t); }, []);
  const go = (e) => {
    e.preventDefault();
    const p = new URLSearchParams({ ...MODES[mode], ...(q.trim() ? { q: q.trim() } : {}) });
    navigate(`/search?${p}`);
  };
  const words = ['Open', 'the', 'Door', 'to', 'Your', 'Next'];
  return (
    <section className="hero" ref={ref}>
      <motion.div className="hero-slides" style={{ y }} aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.div key={slide} className="hero-slide" style={{ backgroundImage: `url("${HERO_SLIDES[slide]}")` }}
            initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1.02 }} exit={{ opacity: 0 }} transition={{ opacity: { duration: 1.4 }, scale: { duration: 7, ease: 'linear' } }} />
        </AnimatePresence>
        <div className="hero-shade" />
      </motion.div>
      <motion.div className="hero-content" style={{ opacity: fade }}>
        <motion.div className="hero-eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <span className="dot" /> Verified properties across Bangalore <span className="dot" />
        </motion.div>
        <h1>
          {words.map((w, i) => (
            <motion.span key={w + i} className="hw" initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.15 + i * 0.07, duration: 0.6 }}>{w} </motion.span>
          ))}
          <motion.em initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.7 }}>Property</motion.em>
        </h1>
        <motion.p className="hero-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
          Buy, rent or list with confidence. Every listing shows exactly what we verified.
        </motion.p>
        <motion.form className="hero-search" onSubmit={go} initial={{ opacity: 0, y: 30, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.9, type: 'spring', damping: 22 }}>
          <div className="search-tabs" role="tablist" aria-label="What are you looking for">
            {Object.keys(MODES).map((m) => (
              <button type="button" key={m} role="tab" aria-selected={mode === m} className={`stab${mode === m ? ' active' : ''}`} onClick={() => setMode(m)}>
                {mode === m && <motion.span layoutId="stab-pill" className="stab-pill" transition={{ type: 'spring', damping: 26, stiffness: 340 }} />}
                <span className="stab-t">{m}</span>
              </button>
            ))}
          </div>
          <div className="search-row">
            <div className="search-wrap">
              <ISearch size={18} />
              <input className="search-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search location, project or builder" placeholder="Search by area, project or builder — e.g. Whitefield" />
            </div>
            <button className="search-btn" type="submit"><ISearch size={18} /> Search</button>
          </div>
          <div className="hero-quick">
            {['Whitefield', 'Sarjapur Road', 'Indiranagar', 'Devanahalli'].map((a) => <Link key={a} to={`/search?q=${encodeURIComponent(a)}`}>{a}</Link>)}
          </div>
        </motion.form>
        <motion.div className="hero-stats" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
          {HERO_STATS.map((s) => <div className="hero-stat" key={s.l}><div className="hero-stat-num"><Counter to={s.n} suffix={s.s} /></div><div className="hero-stat-label">{s.l}</div></div>)}
        </motion.div>
      </motion.div>
      <div className="hero-dots" role="tablist" aria-label="Background photos">
        {HERO_SLIDES.map((_, i) => <button key={i} className={i === slide ? 'on' : ''} onClick={() => setSlide(i)} aria-label={`Show photo ${i + 1}`} aria-selected={i === slide} role="tab" />)}
      </div>
      <motion.div className="scroll-cue" animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} aria-hidden="true"><span /></motion.div>
    </section>
  );
}

function Marquee() {
  return (
    <div className="marquee" aria-label="Builders listed on Eeloka">
      <div className="marquee-track">
        {[...BUILDERS, ...BUILDERS].map((b, i) => <span key={i} aria-hidden={i >= BUILDERS.length}>{b}<i>✦</i></span>)}
      </div>
    </div>
  );
}

function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => { if (paused) return undefined; const t = setInterval(() => setI((x) => (x + 1) % TESTIMONIALS.length), 5500); return () => clearInterval(t); }, [paused]);
  const t = TESTIMONIALS[i];
  return (
    <div className="tcar" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="tcar-quote" aria-hidden="true">“</div>
      <motion.figure key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }}>
          <div className="test-stars" aria-label="5 out of 5 stars">★★★★★</div>
          <blockquote>{t.text}</blockquote>
          <figcaption><div className="test-avatar">{t.name.split(' ').map((w) => w[0]).join('')}</div><div><div className="test-name">{t.name}</div><div className="test-role">{t.role}</div></div></figcaption>
        </motion.figure>
      <div className="tcar-nav">
        <button onClick={() => setI((i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)} aria-label="Previous review">‹</button>
        {TESTIMONIALS.map((_, k) => <button key={k} className={`tcar-dot${k === i ? ' on' : ''}`} onClick={() => setI(k)} aria-label={`Review ${k + 1}`} />)}
        <button onClick={() => setI((i + 1) % TESTIMONIALS.length)} aria-label="Next review">›</button>
      </div>
    </div>
  );
}

export default function Home() {
  const [props, setProps] = useState([]);
  const [err, setErr] = useState('');
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { api('/properties').then((r) => setProps(r.items)).catch((e) => setErr(e.message)).finally(() => setLoaded(true)); }, []);
  const featured = [...props.filter((p) => p.featured && p.status === 'live'), ...props.filter((p) => !p.featured && p.status === 'live')].slice(0, 6);
  const projects = props.filter((p) => p.isNewLaunch || p.type === 'Villa').filter((p) => p.status === 'live').slice(0, 2);
  const icons = { shield: <IShield size={28} />, doc: <IDoc size={28} />, check: <ICircleCheck size={28} /> };
  return (
    <>
      <Hero />
      <Marquee />

      <section className="section">
        <div className="container">
          <SectionHeader eyebrow="Explore by category" title="Find your kind of place" text="From city apartments to garden villas and offices — every listing checked before it goes live." />
          <motion.div className="cat-grid" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
            {CATEGORIES.map((c) => (
              <motion.div key={c.name} variants={rise}>
                <Link to={c.to} className="cat-card">
                  <div className="cat-bg" style={{ background: `url("${c.img}") center/cover, ${c.tint}` }} />
                  <div className="cat-content"><h3>{c.name}</h3><span>{c.count}</span></div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <SectionHeader eyebrow="Curated selection" title="Featured properties" text="Hand-picked verified listings from our most trusted owners and builders." />
          {err && <div className="empty-state"><h3>Listings couldn’t load</h3><p>{err}</p></div>}
          <div className="prop-grid">{featured.map((p, i) => <PropertyCard key={p.id} p={p} index={i} />)}</div>
          {!err && loaded && !featured.length && <div className="empty-state"><h3>No listings yet</h3><p>Restart the API server — it adds the starter properties to an empty database — or approve a listing in the admin panel.</p></div>}
          {!loaded && <div className="prop-grid">{[0, 1, 2].map((k) => <div key={k} className="pcard skeleton" />)}</div>}
          <Reveal className="section-more"><Link className="btn-outline" to="/search">View all properties <IArrowRight /></Link></Reveal>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <SectionHeader dark eyebrow="The Eeloka standard" title="Trust before volume" text="Every listing goes through verification, and we tell you exactly what was checked." />
          <motion.div className="trust-grid" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {TRUST.map((t) => (
              <motion.div key={t.title} className="trust-card" variants={rise} whileHover={{ y: -6 }}>
                <div className="trust-icon">{icons[t.icon]}</div><h3>{t.title}</h3><p>{t.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="section">
          <div className="container">
            <SectionHeader eyebrow="New developments" title="Featured projects" text="New launches and premium homes from verified builders." />
            <div className="proj-grid">
              {projects.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.1}>
                  <Link to={`/property/${p.id}`} className="proj-card">
                    <div className="proj-card-img"><Img src={p.images?.[0]} alt={p.title} /></div>
                    <div className="proj-card-body">
                      <div className="proj-dev">{p.dev}</div><h3>{p.title}</h3>
                      <div className="proj-loc"><IPin size={14} />{p.loc}</div>
                      <div className="proj-tags">{[p.beds ? `${p.beds} BHK` : p.type, p.isNewLaunch ? 'New launch' : 'Ready to move', p.badge].map((t) => <span key={t} className="proj-tag">{t}</span>)}</div>
                      <div className="proj-price">{fmtINR(p.price)}{p.purpose === 'rent' ? '/month' : ' onwards'}</div>
                      <span className="proj-cta">View project →</span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <Reveal className="section-more"><Link className="btn-outline" to="/search?new=1">See all new launches</Link></Reveal>
          </div>
        </section>
      )}

      <section className="section section-cream">
        <div className="container">
          <SectionHeader eyebrow="How it works" title="Your property journey" text="From the first search to the day you move in, every step is clear." />
          <motion.div className="steps-grid" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {STEPS.map((s) => <motion.div key={s.n} className="step-card" variants={rise}><div className="step-num">{s.n}</div><h4>{s.t}</h4><p>{s.d}</p></motion.div>)}
          </motion.div>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <SectionHeader dark eyebrow="For professionals" title="Grow with Eeloka" text="Owners, agents and builders reach verified buyers and tenants — free to list." />
          <motion.div className="cta-cards" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {PRO_CARDS.map((c) => (
              <motion.div key={c.n} className="cta-card" variants={rise} whileHover={{ y: -6 }}>
                <div className="cta-num">{c.n}</div><h3>{c.t}</h3><p>{c.d}</p><Link className="cta-link" to={c.to}>{c.c} →</Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader eyebrow="What people say" title="Trusted by buyers, owners and agents" />
          <Reveal><Testimonials /></Reveal>
        </div>
      </section>
    </>
  );
}
