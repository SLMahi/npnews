import { useState } from 'react';
import { API } from '../api.js';
import { useApp } from '../context.jsx';

export default function ShareBar({ title, url }) {
  const { t } = useApp();
  const [note, setNote] = useState('');
  const u = encodeURIComponent(url);
  const tx = encodeURIComponent(title);

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setNote(t.copied);
    setTimeout(() => setNote(''), 2500);
  };
  const instagram = async () => {
    // Instagram has no web share link, so the link is copied and Instagram is opened.
    await copy();
    setNote(t.instagramHint);
    window.open('https://www.instagram.com/', '_blank', 'noopener');
  };

  const links = [
    ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ['X', `https://twitter.com/intent/tweet?url=${u}&text=${tx}`],
    ['WhatsApp', `https://wa.me/?text=${tx}%20${u}`],
    ['Email', `mailto:?subject=${tx}&body=${u}`],
  ];

  return (
    <div className="share">
      <span className="share-label">{t.share}:</span>
      {links.map(([name, href]) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="share-btn">{name}</a>
      ))}
      <button className="share-btn" onClick={instagram}>Instagram</button>
      <button className="share-btn" onClick={copy}>{t.copyLink}</button>
      <a className="share-btn" href={`${API}/api/rss.xml`} target="_blank" rel="noopener noreferrer">{t.rss}</a>
      {note && <span className="share-note">{note}</span>}
    </div>
  );
}
