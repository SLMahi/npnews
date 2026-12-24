import { Fragment, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../context.jsx';
import ShareBar from '../components/ShareBar.jsx';
import CommentSection from '../components/CommentSection.jsx';
import AdSlot from '../components/AdSlot.jsx';
import Newsletter from '../components/Newsletter.jsx';
import ArticleCard, { MiniRow, articleHref } from '../components/ArticleCard.jsx';
import { SectionTitle, Thumb, readMinutes } from '../components/ui.jsx';
import { bsDate } from '../nepaliDate.js';

// Paragraph numbers (0 = first paragraph) after which an in-body ad is shown
const AD_AFTER = [1, 4];

// Turns a slug into a number, so each article starts its ad rotation at a different ad
const hashOf = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);

// Blocks Ctrl/Cmd + C, X, S, P, U, A on the article page (not inside form fields).
function blockShortcuts(e) {
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if ((e.ctrlKey || e.metaKey) && ['c', 'x', 's', 'p', 'u', 'a'].includes(e.key.toLowerCase())) e.preventDefault();
}
const stop = (e) => e.preventDefault();

export default function Article() {
  const { slug } = useParams();
  const { pick, cat, t, lang } = useApp();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [mostRead, setMostRead] = useState([]);
  const [otherNews, setOtherNews] = useState([]);

  useEffect(() => {
    setD(null);
    setErr('');
    api(`/api/articles/${encodeURIComponent(slug)}`).then(setD).catch((e) => setErr(e.message));
  }, [slug]);

  useEffect(() => {
    api('/api/articles/most-read').then(setMostRead).catch(() => {});
  }, []);

  // One latest story from each OTHER category, for the right-hand column
  useEffect(() => {
    if (!d) return;
    const current = d.article;
    api('/api/articles?limit=60')
      .then((list) => {
        const seen = new Set();
        const picks = [];
        for (const x of list) {
          if (x.slug === current.slug || x.category === current.category || seen.has(x.category)) continue;
          seen.add(x.category);
          picks.push(x);
        }
        setOtherNews(picks.slice(0, 6));
      })
      .catch(() => {});
  }, [d]);

  useEffect(() => {
    document.addEventListener('keydown', blockShortcuts);
    return () => document.removeEventListener('keydown', blockShortcuts);
  }, []);

  if (err) return <p className="notice">{err}</p>;
  if (!d) return <p className="notice">{t.loading}</p>;

  const { article: a, related, prev, next } = d;
  const title = pick(a, 'title');
  const url = `${window.location.origin}/article/${encodeURIComponent(a.slug)}`;
  const paras = pick(a, 'body').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const images = a.images || [];
  const inBody = (im) => im.afterParagraph >= 0 && im.afterParagraph < paras.length;
  const leftover = images.filter((im) => !inBody(im));
  const hl = pick(a, 'highlight');
  const hlAt = Math.min(1, paras.length - 1);
  const adBase = hashOf(a.slug) % 1000; // different starting ad for each article
  const date = bsDate(a.publishedAt, lang);

  const figure = (im, key) => (
    <figure key={key}>
      <Thumb src={im.url} alt={pick(im, 'caption')} />
      {pick(im, 'caption') && <figcaption>{pick(im, 'caption')}</figcaption>}
    </figure>
  );

  return (
    <div className="article-layout">
      <article className="article-main">
        <div className="cat-label">{cat[a.category]}</div>
        <h1 className="article-title">{title}</h1>
        {pick(a, 'summary') && <p className="article-deck">{pick(a, 'summary')}</p>}
        <div className="byline">
          {t.by} <span className="author">{a.author?.name}</span> · <time>{date}</time> · {readMinutes(pick(a, 'body'))} {t.minRead}
        </div>

        <ShareBar title={title} url={url} />
        <AdSlot placement="article_top" index={adBase} />

        {a.coverImage && (
          <figure className="cover">
            <Thumb src={a.coverImage} alt={title} />
            {pick(a, 'coverCaption') && <figcaption>{pick(a, 'coverCaption')}</figcaption>}
          </figure>
        )}

        <div className="protected body" onCopy={stop} onCut={stop} onContextMenu={stop} onDragStart={stop}>
          {paras.map((p, i) => (
            <Fragment key={i}>
              <p className={i === 0 ? 'dropcap' : undefined}>{p}</p>
              {images.filter((im) => im.afterParagraph === i).map((im, k) => figure(im, `${i}-${k}`))}
              {hl && i === hlAt && <blockquote className="pull">{hl}</blockquote>}
              {AD_AFTER.includes(i) && (
                <AdSlot placement="article_body" index={adBase + AD_AFTER.indexOf(i)} className="ad-inline" />
              )}
            </Fragment>
          ))}
          {leftover.map((im, k) => figure(im, `end-${k}`))}
        </div>

        <nav className="prev-next">
          {prev ? (
            <Link to={articleHref(prev)}>‹ {t.prev}<br /><strong>{pick(prev, 'title')}</strong></Link>
          ) : <span />}
          {next ? (
            <Link to={articleHref(next)} className="right">{t.next} ›<br /><strong>{pick(next, 'title')}</strong></Link>
          ) : <span />}
        </nav>

        {related.length > 0 && (
          <section className="block">
            <SectionTitle>{t.moreStories}</SectionTitle>
            <div className="grid">
              {related.map((r) => <ArticleCard key={r._id} a={r} size="sm" />)}
            </div>
          </section>
        )}

        <CommentSection slug={a.slug} />
      </article>

      <aside className="article-side">
        <AdSlot placement="article_sidebar" index={adBase} />

        <SectionTitle>{t.sections}</SectionTitle>
        {otherNews.map((o, i) => (
          <Fragment key={o._id}>
            <MiniRow a={o} />
            {i < otherNews.length - 1 && (
              <AdSlot placement="article_sidebar_between" index={adBase + i} className="ad-side" />
            )}
          </Fragment>
        ))}

        <SectionTitle>{t.mostRead}</SectionTitle>
        {mostRead.map((m, i) => <MiniRow key={m._id} a={m} n={i + 1} />)}

        <div className="side-news"><Newsletter /></div>
      </aside>
    </div>
  );
}
