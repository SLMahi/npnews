import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../context.jsx';
import ArticleCard from '../components/ArticleCard.jsx';
import { SectionTitle } from '../components/ui.jsx';

// Category pages (/category/:cat), search (/search?q=...) and latest (/search).
// Shows 25 stories per page; the rest appear on the next page (?page=2 ...).
export default function Listing() {
  const { cat: catKey } = useParams();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  const { cat, t } = useApp();
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(null);
    const qs = new URLSearchParams({ page: String(page) });
    if (catKey) qs.set('category', catKey);
    if (q) qs.set('q', q);
    api(`/api/articles?${qs}`)
      .then(setData)
      .catch(() => setData({ items: [], pages: 1, total: 0 }));
  }, [catKey, q, page]);

  const goTo = (n) => {
    const p = new URLSearchParams(params);
    if (n <= 1) p.delete('page'); else p.set('page', String(n));
    setParams(p);
    window.scrollTo(0, 0);
  };

  const title = q ? `${t.searchResults}: ${q}` : catKey ? cat[catKey] : t.latest;
  const items = data?.items || [];

  return (
    <section className="block">
      <SectionTitle>{title}</SectionTitle>
      {data === null && <p className="notice">{t.loading}</p>}
      {data && items.length === 0 && <p className="notice">{t.noArticles}</p>}
      {items.length > 0 && (
        <div className="grid">
          {items.map((a) => <ArticleCard key={a._id} a={a} size="md" />)}
        </div>
      )}
      {data && data.pages > 1 && (
        <nav className="pager">
          <button disabled={page <= 1} onClick={() => goTo(page - 1)}>‹ {t.prevPage}</button>
          <span>{t.page} {page} / {data.pages}</span>
          <button disabled={page >= data.pages} onClick={() => goTo(page + 1)}>{t.nextPage} ›</button>
        </nav>
      )}
    </section>
  );
}
