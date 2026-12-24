import { useEffect, useState } from 'react';
import { useApp } from '../context.jsx';
import Logo from './Logo.jsx';

// Animated splash logo shown while the website loads. It leaves once the page
// and the site settings are ready (at least 1.2 s, never longer than 4 s).
export default function Preloader() {
  const { siteReady } = useApp();
  const [minDone, setMinDone] = useState(false);
  const [capped, setCapped] = useState(false);
  const [loaded, setLoaded] = useState(() => document.readyState === 'complete');
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const a = setTimeout(() => setMinDone(true), 1200);
    const b = setTimeout(() => setCapped(true), 4000);
    const onLoad = () => setLoaded(true);
    window.addEventListener('load', onLoad);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
      window.removeEventListener('load', onLoad);
    };
  }, []);

  const done = capped || (minDone && loaded && siteReady);

  useEffect(() => {
    if (!done) return undefined;
    setFading(true);
    const t = setTimeout(() => setGone(true), 600);
    return () => clearTimeout(t);
  }, [done]);

  if (gone) return null;
  return (
    <div className={`preloader${fading ? ' out' : ''}`} role="status" aria-label="Loading">
      <div className="pl-logo"><Logo /></div>
      <div className="pl-track"><span /></div>
    </div>
  );
}
