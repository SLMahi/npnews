import { useEffect, useState } from 'react';
import { api, mediaUrl } from '../api.js';
import { useApp } from '../context.jsx';

// One shared request per placement, so many sliders on a page cost one call.
const adCache = new Map();
const loadAds = (placement) => {
  if (!adCache.has(placement)) {
    adCache.set(placement, api(`/api/ads?placement=${placement}`)
      .then((l) => l.filter((a) => a.image))
      .catch((e) => { adCache.delete(placement); throw e; }));
  }
  return adCache.get(placement);
};

let settingsCache = null;
const loadSettings = () => {
  if (!settingsCache) settingsCache = api('/api/ads/settings').catch(() => { settingsCache = null; return []; });
  return settingsCache;
};

// Auto-sliding ad slider for one placement (set up in the admin dashboard).
// Each slider has its own arrows, dots, autoplay and speed. `index` is the
// starting ad, so several sliders on one page show different ads.
export default function AdSlot({ placement, index = 0, className = '' }) {
  const { t } = useApp();
  const [ads, setAds] = useState([]);
  const [cfg, setCfg] = useState({ autoplay: true, intervalSec: 5 });
  const [i, setI] = useState(index);
  const [hover, setHover] = useState(false);
  const n = ads.length;

  useEffect(() => {
    loadAds(placement).then(setAds).catch(() => {});
    loadSettings().then((list) => {
      const s = list.find((x) => x.placement === placement);
      if (s) setCfg({ autoplay: s.autoplay, intervalSec: s.intervalSec });
    });
  }, [placement]);

  useEffect(() => { setI(index); }, [index]);

  useEffect(() => {
    if (n < 2 || !cfg.autoplay || hover) return undefined;
    const id = setInterval(() => setI((x) => (x + 1) % n), cfg.intervalSec * 1000);
    return () => clearInterval(id);
  }, [n, cfg.autoplay, cfg.intervalSec, hover]);

  if (!n) return null;
  const k = ((i % n) + n) % n;
  const ad = ads[k];
  const go = (d) => setI((x) => (((x + d) % n) + n) % n);

  return (
    <div className={`ad ad-slider ${className}`} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <span className="ad-label">- {t.ad} -</span>
      <div className="ad-stage">
        <a href={ad.linkUrl || '#'} target="_blank" rel="noopener noreferrer sponsored">
          <img src={mediaUrl(ad.image)} alt={ad.title} loading="lazy" />
        </a>
        {n > 1 && (
          <>
            <button className="ad-nav prev" aria-label="Previous ad" onClick={() => go(-1)}>‹</button>
            <button className="ad-nav next" aria-label="Next ad" onClick={() => go(1)}>›</button>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="ad-dots">
          {ads.map((_, d) => (
            <button key={d} className={d === k ? 'on' : ''} onClick={() => setI(d)} aria-label={`Ad ${d + 1}`} />
          ))}
        </div>
      )}
    </div>
  );
}
