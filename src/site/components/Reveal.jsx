import { motion } from 'framer-motion';

const ease = [0.2, 0.7, 0.2, 1];
export function Reveal({ children, delay = 0, y = 26, className, as = 'div', ...rest }) {
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.65, ease, delay }} {...rest}>
      {children}
    </M>
  );
}

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
export const rise = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

export function SectionHeader({ eyebrow, title, text, dark }) {
  return (
    <Reveal className="section-header">
      {eyebrow && <div className="eyebrow" style={dark ? { color: 'var(--gold-light)' } : undefined}>{eyebrow}</div>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </Reveal>
  );
}
