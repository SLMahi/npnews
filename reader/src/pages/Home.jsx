import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../context.jsx';
import ArticleCard, { MiniRow, articleHref } from '../components/ArticleCard.jsx';
import HeroSlider from '../components/HeroSlider.jsx';
import Carousel from '../components/Carousel.jsx';
import AdSlot from '../components/AdSlot.jsx';
import Newsletter from '../components/Newsletter.jsx';
import { SectionTitle, Thumb } from '../components/ui.jsx';

export default function Home() {
  const { pick, cat, t } = useApp();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    // Every category except Business and Politics gets its own block (categories are editable in admin)
    api('/api/categories')
      .then((all) => {
        const topicKeys = all.map((c) => c.key).filter((k) => k !== 'business' && k !== 'politics');
        return Promise.all([
          api('/api/articles?featured=true&limit=5'),
          api('/api/articles?justIn=true&limit=5'),
          api('/api/articles?category=business&limit=5'),
          api('/api/articles?category=politics&limit=5'),
          api('/api/articles?limit=12'),
          ...topicKeys.map((c) => api(`/api/articles?category=${c}&limit=3`)),
        ]).then((r) => setD({
          featured: r[0], justIn: r[1], business: r[2], politics: r[3],
          latest: r[4], topics: r.slice(5), topicKeys,
        }));
      })
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <p className="notice">{err}</p>;
  if (!d) return <p className="notice">{t.loading}</p>;

  const { featured, justIn, business, politics, latest, topics, topicKeys } = d;
  const [jiLead, ...jiRest] = justIn;
  const [polLead, ...polRest] = politics;

  return (
    <>
      <AdSlot placement="hero" index={0} className="ad-wide" />

      {/* Hero: left = Just In (3) | centre = newly added stories slider | right = Featured (5) */}
      <section className="hero-grid">
        <div className="hero-side">
          {justIn.slice(0, 3).map((a) => <ArticleCard key={a._id} a={a} size="sm" />)}
        </div>
        <HeroSlider items={latest.slice(0, 6)} />
        <aside className="most-read">
          <SectionTitle>{t.featured}</SectionTitle>
          {featured.slice(0, 5).map((a, i) => <MiniRow key={a._id} a={a} n={i + 1} />)}
          <AdSlot placement="sidebar" index={0} />
          <AdSlot placement="sidebar" index={1} />
        </aside>
      </section>

      <AdSlot placement="below_hero" index={0} className="ad-wide" />

      {jiLead && (
        <section className="block">
          <SectionTitle>{t.justIn}</SectionTitle>
          <div className="justin">
            <ArticleCard a={jiLead} size="lg" />
            <div>{jiRest.map((a) => <MiniRow key={a._id} a={a} />)}</div>
          </div>
        </section>
      )}

      <AdSlot placement="between_sections" index={0} className="ad-wide" />

      {featured.length > 0 && (
        <section className="block">
          <SectionTitle>{t.featured}</SectionTitle>
          <Carousel perView={4}>
            {featured.map((a) => <ArticleCard key={a._id} a={a} size="md" />)}
          </Carousel>
        </section>
      )}

      <AdSlot placement="below_carousel" index={0} className="ad-wide" />

      <AdSlot placement="between_sections" index={1} className="ad-wide" />

      {business.length > 0 && (
        <section className="block">
          <SectionTitle>{cat.business}</SectionTitle>
          <div className="two-big">
            {business.slice(0, 2).map((a) => <ArticleCard key={a._id} a={a} size="row" />)}
          </div>
          <div className="three-small">
            {business.slice(2, 5).map((a) => <MiniRow key={a._id} a={a} />)}
          </div>
        </section>
      )}

      <AdSlot placement="between_sections" index={2} className="ad-wide" />

      {polLead && (
        <section className="block">
          <SectionTitle>{cat.politics}</SectionTitle>
          <div className="feature-grid">
            <Link to={articleHref(polLead)} className="feature-lead">
              <Thumb src={polLead.coverImage} alt={pick(polLead, 'title')} />
              <div className="feature-box">
                <span className="cat">{cat[polLead.category]}</span>
                <h3>{pick(polLead, 'title')}</h3>
              </div>
            </Link>
            <div className="feature-rest">
              {polRest.map((a) => <ArticleCard key={a._id} a={a} size="sm" />)}
            </div>
          </div>
        </section>
      )}

      <AdSlot placement="between_sections" index={3} className="ad-wide" />

      <section className="block">
        <SectionTitle>{t.sections}</SectionTitle>
        <div className="topics">
          {topicKeys.map((c, i) => {
            const list = topics[i] || [];
            if (!list.length) return null;
            return (
              <div key={c} className="topic">
                <h3 className="topic-title"><Link to={`/category/${c}`}>{cat[c]}</Link></h3>
                <ArticleCard a={list[0]} size="md" />
                {list.slice(1).map((a) => <MiniRow key={a._id} a={a} />)}
              </div>
            );
          })}
        </div>
      </section>

      <AdSlot placement="between_sections" index={4} className="ad-wide" />

      <section className="block"><Newsletter variant="banner" /></section>

      {latest.length > 0 && (
        <section className="block">
          <SectionTitle>{t.latest}</SectionTitle>
          <Carousel perView={4}>
            {latest.map((a) => <ArticleCard key={a._id} a={a} size="sm" />)}
          </Carousel>
        </section>
      )}
    </>
  );
}
