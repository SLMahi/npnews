import { useEffect, useState } from 'react';
import { api, mediaUrl } from '../api.js';
import { useApp } from '../context.jsx';

const KEY = 'np_popup_closed_at';
const HOURS_BETWEEN = 6;   // a reader who closes it is not bothered again for 6 hours
const DELAY_MS = 3000;     // shown 3 seconds after the page loads

// Pop-up advertisement (placement "popup"). Shows one random active ad.
export default function PopupAd() {
  const { t } = useApp();
  const [ad, setAd] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer;
    const last = Number(localStorage.getItem(KEY) || 0);
    if (Date.now() - last < HOURS_BETWEEN * 3600e3) return undefined;
    api('/api/ads?placement=popup')
      .then((list) => {
        const usable = list.filter((a) => a.image);
        if (cancelled || !usable.length) return;
        setAd(usable[Math.floor(Math.random() * usable.length)]);
        timer = setTimeout(() => setOpen(true), DELAY_MS);
      })
      .catch(() => {});
    return () => { cancelled = true; clearTimeout(timer); };
  }, []);

  const close = () => {
    setOpen(false);
    localStorage.setItem(KEY, String(Date.now()));
  };

  if (!open || !ad) return null;
  return (
    <div className="popup-backdrop" onClick={close}>
      <div className="popup" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="popup-x" onClick={close} aria-label="Close">×</button>
        <span className="ad-label">- {t.ad} -</span>
        <a href={ad.linkUrl || '#'} target="_blank" rel="noopener noreferrer sponsored" onClick={close}>
          <img src={mediaUrl(ad.image)} alt={ad.title} />
        </a>
      </div>
    </div>
  );
}
