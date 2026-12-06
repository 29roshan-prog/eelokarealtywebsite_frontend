import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext.jsx';
import Img from '../../shared/Img.jsx';
import { fmtINR, areaText } from '../../shared/format.js';
import { IBed, IBath, IArea, IHeart, ICompare, IPin } from '../../shared/icons.jsx';

export default function PropertyCard({ p, index = 0 }) {
  const { saved, compare, toggleSave, toggleCompare } = useApp();
  const sv = saved.includes(p.id), cm = compare.includes(p.id);
  return (
    <motion.div className="pcard" layout initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(index, 6) * 0.06 }} whileHover={{ y: -8 }}>
      <Link to={`/property/${p.id}`} className="pcard-link" aria-label={`${p.title}, ${fmtINR(p.price)}${p.purpose === 'rent' ? ' per month' : ''}`} />
      <div className="pcard-img">
        <Img src={p.images?.[0]} alt={p.title} />
        <div className="pcard-badges"><span className={`pbadge ${p.status === 'sold' ? 'gray' : p.badgeColor}`}>✓ {p.status === 'sold' ? (p.purpose === 'rent' ? 'Rented out' : 'Sold') : p.badge}</span></div>
        <div className="pcard-tools">
          <button className={`pcard-save${sv ? ' saved' : ''}`} onClick={() => toggleSave(p.id)} aria-label={sv ? 'Remove from saved' : 'Save property'} aria-pressed={sv}><IHeart size={18} /></button>
          <button className={`pcard-cmp${cm ? ' on' : ''}`} onClick={() => toggleCompare(p.id)} aria-label={cm ? 'Remove from compare' : 'Add to compare'} aria-pressed={cm}><ICompare /></button>
        </div>
      </div>
      <div className="pcard-body">
        <div className="pcard-price">{fmtINR(p.price)}{p.purpose === 'rent' && <span> /month</span>}</div>
        <div className="pcard-title">{p.title}</div>
        <div className="pcard-loc"><IPin size={14} />{p.loc}</div>
        <div className="pcard-feats">
          {p.beds > 0 && <div className="pfeat"><IBed size={15} /><strong>{p.beds}</strong> Beds</div>}
          <div className="pfeat"><IBath size={15} /><strong>{p.baths}</strong> Baths</div>
          <div className="pfeat"><IArea size={15} /><strong>{areaText(p)}</strong></div>
        </div>
      </div>
    </motion.div>
  );
}
