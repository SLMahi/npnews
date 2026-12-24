import { useEffect, useState } from 'react';
import { api, ROLE, getToken, tokenKey, mediaUrl } from './api.js';
import Login from './pages/Login.jsx';
import Articles from './pages/Articles.jsx';
import Writers from './pages/Writers.jsx';
import Ads from './pages/Ads.jsx';
import Comments from './pages/Comments.jsx';
import Categories from './pages/Categories.jsx';
import SiteSettings from './pages/SiteSettings.jsx';

// Admin site: all tabs. Writer site: only their own articles.
const TABS = ROLE === 'admin'
  ? [['articles', 'All Articles'], ['categories', 'Categories'], ['site', 'Logo & Company'], ['writers', 'Writers'], ['ads', 'Advertisements'], ['comments', 'Comments']]
  : [['articles', 'My Articles']];

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(!!getToken());
  const [tab, setTab] = useState(TABS[0][0]);
  const [site, setSite] = useState(null);

  // Header shows the logo set in admin (text or image)
  useEffect(() => { api('/api/site').then(setSite).catch(() => {}); }, []);

  useEffect(() => {
    const expired = () => setUser(null);
    window.addEventListener('np-logout', expired);
    if (getToken()) {
      api('/api/auth/me')
        .then((r) => { if (r.user.role === ROLE) setUser(r.user); else localStorage.removeItem(tokenKey); })
        .catch(() => localStorage.removeItem(tokenKey))
        .finally(() => setChecking(false));
    }
    return () => window.removeEventListener('np-logout', expired);
  }, []);

  if (checking) return <p className="notice">Loading…</p>;
  if (!user) return <Login onLogin={setUser} />;

  const logout = () => { localStorage.removeItem(tokenKey); setUser(null); };

  return (
    <div>
      <header className="dash-top">
        <div className="logo">{site?.logoType === 'image' && site.logoImage
          ? <img className="dash-logo" src={mediaUrl(site.logoImage)} alt="" />
          : <><span className="logo-bars" />{site?.logoText || 'NP NEWS'}</>} <small>{ROLE === 'admin' ? 'Admin' : 'Writer'}</small></div>
        <div className="who">{user.name}<button onClick={logout}>Log out</button></div>
      </header>
      <nav className="tabs">
        {TABS.map(([key, label]) => (
          <button key={key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </nav>
      <main className="dash-main">
        {tab === 'articles' && <Articles />}
        {tab === 'categories' && ROLE === 'admin' && <Categories />}
        {tab === 'site' && ROLE === 'admin' && <SiteSettings />}
        {tab === 'writers' && ROLE === 'admin' && <Writers />}
        {tab === 'ads' && ROLE === 'admin' && <Ads />}
        {tab === 'comments' && ROLE === 'admin' && <Comments />}
      </main>
    </div>
  );
}
