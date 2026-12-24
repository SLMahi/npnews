import { useApp } from '../context.jsx';
import { mediaUrl } from '../api.js';

// The site logo, set in admin: either a text logo or an uploaded image.
export default function Logo() {
  const { site } = useApp();
  if (site?.logoType === 'image' && site.logoImage) {
    return <img className="logo-img" src={mediaUrl(site.logoImage)} alt={site.company?.name || 'Logo'} />;
  }
  return <><span className="logo-bars" />{site?.logoText || 'NP NEWS'}</>;
}
