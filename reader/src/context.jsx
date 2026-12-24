import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { STR, CAT } from './i18n.js';
import { api } from './api.js';

const Ctx = createContext(null);

export function AppProvider({ children }) {
  // Nepali is the default. The key is versioned so older saved "English" choices do not override it.
  const [lang, setLang] = useState(() => localStorage.getItem('np_lang_v2') || 'ne');
  const [theme, setTheme] = useState(() => localStorage.getItem('np_theme') || 'light');
  const [categories, setCategories] = useState([]); // editable from the admin dashboard
  const [site, setSite] = useState(null);           // logo + company details from admin
  const [siteReady, setSiteReady] = useState(false);

  useEffect(() => {
    localStorage.setItem('np_lang_v2', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('np_theme', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    api('/api/categories').then(setCategories).catch(() => {});
    api('/api/site').then(setSite).catch(() => {}).finally(() => setSiteReady(true));
  }, []);

  // Category labels: from the API when loaded, otherwise the built-in defaults
  const catMap = useMemo(() => {
    const build = (l) => (categories.length
      ? Object.fromEntries(categories.map((c) => [c.key, (l === 'en' && c.nameEn) || c.nameNe]))
      : CAT[l]);
    return { ne: build('ne'), en: build('en') };
  }, [categories]);

  // Pick the English field when available, otherwise fall back to the Nepali one.
  const pick = (item, field) => (lang === 'en' && item[field + 'En']) || item[field] || '';

  const value = {
    lang, setLang, theme, setTheme, pick,
    t: STR[lang],
    cat: catMap[lang],
    categories, site, siteReady,
    locale: lang === 'ne' ? 'ne-NP' : 'en-US',
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useApp = () => useContext(Ctx);
