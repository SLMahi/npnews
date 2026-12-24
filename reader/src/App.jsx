import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Article from './pages/Article.jsx';
import Listing from './pages/Listing.jsx';
import Privacy from './pages/Privacy.jsx';
import PopupAd from './components/PopupAd.jsx';
import Preloader from './components/Preloader.jsx';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="site">
      <Preloader />
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/article/:slug" element={<Article />} />
          <Route path="/category/:cat" element={<Listing />} />
          <Route path="/search" element={<Listing />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
      <PopupAd />
    </div>
  );
}
