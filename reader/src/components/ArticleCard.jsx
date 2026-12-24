import { Link } from 'react-router-dom';
import { useApp } from '../context.jsx';
import { Thumb } from './ui.jsx';
import { bsDate } from '../nepaliDate.js';

export const articleHref = (a) => `/article/${encodeURIComponent(a.slug)}`;

// size: 'lg' | 'md' | 'sm' | 'row'
export default function ArticleCard({ a, size = 'md', showImage = true }) {
  const { pick, cat, lang } = useApp();
  const href = articleHref(a);
  const date = bsDate(a.publishedAt, lang);
  return (
    <article className={`card card-${size}`}>
      {showImage && (
        <Link to={href} className="card-img">
          <Thumb src={a.coverImage} alt={pick(a, 'title')} />
        </Link>
      )}
      <div className="card-body">
        <div className="meta">
          <span className="cat">{cat[a.category]}</span>
          <span className="dot" />
          <time>{date}</time>
        </div>
        <h3 className="card-title"><Link to={href}>{pick(a, 'title')}</Link></h3>
        {size === 'lg' && <p className="card-sum">{pick(a, 'summary')}</p>}
      </div>
    </article>
  );
}

// Compact list row used in "Most Read", "Just In" and side lists
export function MiniRow({ a, n }) {
  const { pick, cat } = useApp();
  const href = articleHref(a);
  return (
    <div className="mini">
      <div className="mini-main">
        {n && <span className="mini-num">{n}</span>}
        <div>
          <h4 className="mini-title"><Link to={href}>{pick(a, 'title')}</Link></h4>
          <div className="meta"><span className="cat">{cat[a.category]}</span></div>
        </div>
      </div>
      <Link to={href} className="mini-img"><Thumb src={a.coverImage} alt="" /></Link>
    </div>
  );
}
