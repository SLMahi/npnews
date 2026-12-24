import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context.jsx';
import { bsToday } from '../nepaliDate.js';
import Logo from './Logo.jsx';

export default function Header() {
  const { lang, setLang, theme, setTheme, t, cat } = useApp();
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const today = bsToday(lang);

  const search = (e) => {
    e.preventDefault();
    if (q.trim()) nav(`/search?q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  return (
    <header className="site-header">
      <div className="top">
        <div className="container top-inner">
          <Link to="/" className="logo"><Logo /></Link>
          <span className="today">{today}</span>
          <nav className="main-nav">
            <NavLink to="/" end>{t.home}</NavLink>
            <NavLink to="/category/business">{cat.business}</NavLink>
            <NavLink to="/category/politics">{cat.politics}</NavLink>
            <NavLink to="/search">{t.latest}</NavLink>
          </nav>
          <div className="tools">
            <form onSubmit={search} className="search-form" role="search">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.searchPh} aria-label={t.search} />
            </form>
            <button className="pill" onClick={() => setLang(lang === 'ne' ? 'en' : 'ne')}>{t.langBtn}</button>
            <button className="pill" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? t.light : t.dark}
            </button>
          </div>
        </div>
      </div>
      <div className="cats">
        <div className="container cats-inner">
          <span className="ql">{t.quickLinks}:</span>
          {Object.keys(cat).map((c) => (
            <NavLink key={c} to={`/category/${c}`}>{cat[c]}</NavLink>
          ))}
        </div>
      </div>
    </header>
  );
}
