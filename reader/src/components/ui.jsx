import { mediaUrl } from '../api.js';

export function Thumb({ src, alt = '' }) {
  return src ? <img src={mediaUrl(src)} alt={alt} loading="lazy" /> : <div className="thumb-empty" aria-hidden="true" />;
}

export function SectionTitle({ children }) {
  return (
    <h2 className="sec-title">
      {children}
      <span className="slashes" aria-hidden="true" />
    </h2>
  );
}

// Roughly 200 words per minute
export function readMinutes(text) {
  return Math.max(1, Math.round((text || '').split(/\s+/).filter(Boolean).length / 200));
}
