import { useEffect, useState } from 'react';
import { api, uploadImage, mediaUrl } from '../api.js';

const EMPTY_CO = {
  name: '', nameEn: '', registrationNo: '', registeredWith: '', registrationDate: '', panNo: '',
  address: '', addressEn: '', phone: '', email: '', website: '',
};

// Admin only: site logo (text or image) and company details shown in the reader footer
export default function SiteSettings() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const normalise = (d) => ({ ...d, company: { ...EMPTY_CO, ...d.company }, editors: d.editors || [] });

  useEffect(() => {
    api('/api/site').then((d) => setS(normalise(d))).catch((e) => setMsg(e.message));
  }, []);

  if (!s) return <p className="muted">{msg || 'Loading…'}</p>;

  const setCo = (k, v) => setS((p) => ({ ...p, company: { ...p.company, [k]: v } }));
  const setEd = (i, k, v) => setS((p) => ({ ...p, editors: p.editors.map((e, j) => (j === i ? { ...e, [k]: v } : e)) }));
  const addEd = () => setS((p) => ({ ...p, editors: [...p.editors, { name: '', role: '' }] }));
  const delEd = (i) => setS((p) => ({ ...p, editors: p.editors.filter((_, j) => j !== i) }));

  const onLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('Uploading…');
    try {
      const url = await uploadImage(file);
      setS((p) => ({ ...p, logoImage: url, logoType: 'image' }));
      setMsg('Logo uploaded. Click Save to publish it.');
    } catch (err) {
      setMsg(err.message);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const saved = await api('/api/site', {
        method: 'PUT',
        body: {
          logoType: s.logoType,
          logoText: s.logoText,
          logoImage: s.logoImage,
          company: s.company,
          editors: s.editors.filter((x) => x.name.trim()),
        },
      });
      setS(normalise(saved));
      setMsg('Saved. Refresh the reader site to see the change.');
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save}>
      <section>
        <h2>Logo</h2>
        <p className="muted">Used in the top header, the footer, and the loading animation on the reader site.</p>
        <div className="grid-form">
          <label className="muted" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="radio" name="logoType" checked={s.logoType === 'text'} onChange={() => setS({ ...s, logoType: 'text' })} /> Text logo
          </label>
          <label className="muted" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="radio" name="logoType" checked={s.logoType === 'image'} onChange={() => setS({ ...s, logoType: 'image' })} /> Image logo
          </label>
          <input placeholder="Text logo, e.g. NP NEWS" value={s.logoText} maxLength={40}
            onChange={(e) => setS({ ...s, logoText: e.target.value })} />
          <input type="file" accept="image/*" onChange={onLogo} />
          {s.logoImage && <img className="ad-thumb" src={mediaUrl(s.logoImage)} alt="Current logo" />}
        </div>
      </section>

      <section>
        <h2>Company details (footer)</h2>
        <div className="grid-form">
          <input placeholder="Company name (नेपाली)" value={s.company.name} onChange={(e) => setCo('name', e.target.value)} />
          <input placeholder="Company name (English)" value={s.company.nameEn} onChange={(e) => setCo('nameEn', e.target.value)} />
          <input placeholder="Registration number" value={s.company.registrationNo} onChange={(e) => setCo('registrationNo', e.target.value)} />
          <input placeholder="Registered with (office)" value={s.company.registeredWith} onChange={(e) => setCo('registeredWith', e.target.value)} />
          <input placeholder="Registration date" value={s.company.registrationDate} onChange={(e) => setCo('registrationDate', e.target.value)} />
          <input placeholder="PAN number" value={s.company.panNo} onChange={(e) => setCo('panNo', e.target.value)} />
          <input placeholder="Address (नेपाली)" value={s.company.address} onChange={(e) => setCo('address', e.target.value)} />
          <input placeholder="Address (English)" value={s.company.addressEn} onChange={(e) => setCo('addressEn', e.target.value)} />
          <input placeholder="Phone" value={s.company.phone} onChange={(e) => setCo('phone', e.target.value)} />
          <input placeholder="Email" value={s.company.email} onChange={(e) => setCo('email', e.target.value)} />
          <input placeholder="Website (https://…)" value={s.company.website} onChange={(e) => setCo('website', e.target.value)} />
        </div>
      </section>

      <section>
        <h2>Editors (editorial board)</h2>
        <table className="tbl">
          <thead><tr><th>Name</th><th>Role / title</th><th></th></tr></thead>
          <tbody>
            {s.editors.map((ed, i) => (
              <tr key={i}>
                <td><input value={ed.name} onChange={(e) => setEd(i, 'name', e.target.value)} /></td>
                <td><input value={ed.role} placeholder="e.g. Editor-in-Chief" onChange={(e) => setEd(i, 'role', e.target.value)} /></td>
                <td><button type="button" className="danger" onClick={() => delEd(i)}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" onClick={addEd}>+ Add editor</button>
      </section>

      <div className="actions" style={{ marginTop: 18 }}>
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save logo & company details'}</button>
      </div>
      {msg && <p className="msg">{msg}</p>}
    </form>
  );
}
