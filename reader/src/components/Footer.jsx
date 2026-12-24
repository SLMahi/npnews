import { Link } from 'react-router-dom';
import { useApp } from '../context.jsx';
import { CONTACT } from '../api.js';
import Newsletter from './Newsletter.jsx';
import AdSlot from './AdSlot.jsx';
import Logo from './Logo.jsx';

// One labelled line in the company details (hidden when empty)
const Row = ({ label, value, href }) => {
  if (!value) return null;
  return (
    <li>
      <b>{label}:</b>{' '}
      {href ? <a href={href} target="_blank" rel="noopener noreferrer">{value}</a> : value}
    </li>
  );
};

export default function Footer() {
  const { t, cat, pick, site } = useApp();
  const co = site?.company || {};
  const editors = (site?.editors || []).filter((e) => e.name);
  const hasCompany = Object.values(co).some(Boolean) || editors.length > 0;
  return (
    <footer className="site-footer">
      <div className="container">
        <AdSlot placement="footer" className="ad-wide" />
        <div className="foot-grid">
          <div>
            <div className="logo"><Logo /></div>
            <p>{t.footerAbout}</p>
            <Newsletter />
          </div>
          {hasCompany && (
            <div className="foot-company">
              <h4>{t.companyInfo}</h4>
              {pick(co, 'name') && <p className="co-name">{pick(co, 'name')}</p>}
              <ul>
                <Row label={t.regNo} value={co.registrationNo} />
                <Row label={t.registeredWith} value={co.registeredWith} />
                <Row label={t.regDate} value={co.registrationDate} />
                <Row label={t.panNo} value={co.panNo} />
                <Row label={t.addrLbl} value={pick(co, 'address')} />
                <Row label={t.phoneLbl} value={co.phone} />
                <Row label={t.emailLbl} value={co.email} href={co.email ? `mailto:${co.email}` : undefined} />
                <Row label={t.webLbl} value={co.website} href={co.website} />
              </ul>
              {editors.length > 0 && (
                <>
                  <h5>{t.editorial}</h5>
                  <ul>
                    {editors.map((e, i) => (
                      <li key={i}><b>{e.name}</b>{e.role ? ` — ${e.role}` : ''}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
          <div className="foot-links">
            <h4>{t.quickLinks}</h4>
            {Object.keys(cat).map((c) => (
              <Link key={c} to={`/category/${c}`}>{cat[c]}</Link>
            ))}
            <h4 className="foot-h">{t.aboutCompany}</h4>
            <a href={`mailto:${CONTACT}`}>{t.contact}</a>
            <a href={`mailto:${CONTACT}?subject=Advertising`}>{t.advertise}</a>
            <Link to="/privacy">{t.privacy}</Link>
            <a href={`mailto:${CONTACT}?subject=News%20tip`}>{t.submitTip}</a>
          </div>
        </div>
        <p className="copy">© {new Date().getFullYear()} NP News. {t.rights}</p>
      </div>
    </footer>
  );
}
