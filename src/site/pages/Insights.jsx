import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Modal from '../../shared/Modal.jsx';
import { IWhatsApp } from '../../shared/icons.jsx';
import { INSIGHTS, ARTICLE_BODY } from '../data/insights.js';
import { HERO_SLIDES, CATEGORIES } from '../data/content.js';
import { useApp } from '../context/AppContext.jsx';

const CATS = ['All', 'Market Trends', 'Buying Guide', 'Renting Tips', 'Investment', 'Legal'];
const IMGS = [...HERO_SLIDES, ...CATEGORIES.map((c) => c.img)];

export default function Insights() {
  const [sp, setSp] = useSearchParams();
  const navigate = useNavigate();
  const { openWhatsApp } = useApp();
  const [cat, setCat] = useState('All');
  const open = INSIGHTS.find((a) => String(a.id) === sp.get('article'));
  const L = cat === 'All' ? INSIGHTS : INSIGHTS.filter((a) => a.cat === cat);
  useEffect(() => { document.title = open ? `${open.title} — Eeloka Insights` : 'Insights — Eeloka Realty'; }, [open]);
  return (
    <div className="insights-page">
      <motion.div className="insights-hero" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1>Real estate insights</h1><p>Market analysis, guides and checklists to help you make smarter property decisions.</p>
      </motion.div>
      <div className="insights-tabs" role="group" aria-label="Filter articles">
        {CATS.map((c) => <button key={c} className={`itab${cat === c ? ' active' : ''}`} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <motion.div layout className="insights-grid">
        <AnimatePresence>
          {L.map((a, i) => (
            <motion.article layout key={a.id} className={`ins-card${i === 0 && cat === 'All' ? ' ins-featured' : ''}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, delay: i * 0.03 }} tabIndex={0} role="link" onClick={() => setSp({ article: a.id })} onKeyDown={(e) => e.key === 'Enter' && setSp({ article: a.id })}>
              <div className="ins-card-img"><img src={IMGS[a.id % IMGS.length]} alt="" loading="lazy" onError={(e) => e.currentTarget.remove()} /><div className="ins-card-cat">{a.cat}</div></div>
              <div className="ins-card-body"><div className="ins-card-meta">{a.date} · {a.read}</div><h3>{a.title}</h3><p>{a.desc}</p>
                <div className="ins-card-footer"><div className="ins-card-author"><div className="ins-card-avatar">{a.avatar}</div><span>{a.author}</span></div><span className="ins-read-time">Read article →</span></div></div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
      <Modal open={!!open} onClose={() => setSp({})} size="wide" label="Article">
        {open && (
          <article className="article">
            <div className="article-cat">{open.cat}</div><h2>{open.title}</h2>
            <div className="article-meta"><span className="ins-card-avatar">{open.avatar}</span>{open.author} · {open.date} · {open.read}</div>
            <p className="article-lead">{open.desc}</p>
            {ARTICLE_BODY[open.cat].map((t) => <p key={t.slice(0, 20)}>{t}</p>)}
            <div className="article-cta"><button className="btn-gold" onClick={() => navigate('/search')}>Browse properties</button>
              <button className="btn-ghost" onClick={() => openWhatsApp(`Hi Eeloka, I read “${open.title}” and would like advice.`)}><IWhatsApp /> Ask an advisor</button></div>
          </article>
        )}
      </Modal>
    </div>
  );
}
