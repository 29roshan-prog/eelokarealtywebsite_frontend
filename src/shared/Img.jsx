import { useState } from 'react';
import { imgUrl } from './api.js';
import { IHome } from './icons.jsx';

/** Image with a branded placeholder when it’s missing or fails to load. */
export default function Img({ src, alt = '', className = '', loading = 'lazy' }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <div className={`img-ph ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined}><IHome size={34} /></div>;
  return <img src={imgUrl(src)} alt={alt} loading={loading} className={className} onError={() => setBad(true)} />;
}
