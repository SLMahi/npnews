import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context.jsx';
import { articleHref } from './ArticleCard.jsx';
import { Thumb } from './ui.jsx';

// Main hero slider (featured stories). Auto-advances every 6 seconds.
export default function HeroSlider({ items }) {
  const { pick, cat } = useApp();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (items.length < 2) return undefined;
    const id = setInterval(() => setI((x) => (x + 1) % items.length), 6000);
    return () => clearInterval(id);
  }, [items.length]);

  if (!items.length) return null;
  const a = items[i % items.length];
  return (
    <div className="hero">
      <Link to={articleHref(a)} className="hero-bg">
        <Thumb src={a.coverImage} alt={pick(a, 'title')} />
      </Link>
      <div className="hero-overlay">
        <span className="cat">{cat[a.category]}</span>
        <h2><Link to={articleHref(a)}>{pick(a, 'title')}</Link></h2>
        <p>{pick(a, 'summary')}</p>
      </div>
      <div className="dots">
        {items.map((_, k) => (
          <button key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} />
        ))}
      </div>
    </div>
  );
}
