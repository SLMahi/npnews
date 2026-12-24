import { useEffect, useState } from 'react';
import { api, uploadImage, mediaUrl } from '../api.js';

const PLACES = [
  ['popup', 'Pop-up (whole site)'],
  ['hero', 'Homepage: top (above hero)'],
  ['below_hero', 'Homepage: below hero'],
  ['below_carousel', 'Homepage: below Featured carousel'],
  ['sidebar', 'Homepage: sidebar'],
  ['between_sections', 'Homepage: between sections'],
  ['article_top', 'Article: below share bar'],
  ['article_body', 'Article: between paragraphs'],
  ['article_sidebar', 'Article: sidebar (top)'],
  ['article_sidebar_between', 'Article: sidebar between categories'],
  ['footer', 'Footer'],
];
const EMPTY = { title: '', image: '', linkUrl: '', placement: 'below_hero', active: true, sortOrder: 0 };

// Admin only: add / modify / update / delete advertisements
export default function Ads() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');

  const [settings, setSettings] = useState([]);

  const load = () => api('/api/ads/all').then(setList).catch((e) => setMsg(e.message));
  const loadSettings = () => api('/api/ads/settings').then(setSettings).catch(() => {});
  useEffect(() => { load(); loadSettings(); }, []);

  // Each slider (placement) has its own autoplay and speed
  const setSetting = (placement, patch) =>
    setSettings((list) => list.map((x) => (x.placement === placement ? { ...x, ...patch } : x)));
  const saveSetting = (row) =>
    api(`/api/ads/settings/${row.placement}`, {
      method: 'PUT',
      body: { autoplay: row.autoplay, intervalSec: Number(row.intervalSec) || 5 },
    })
      .then(() => setMsg(`Slider saved: ${PLACES.find(([v]) => v === row.placement)?.[1]}`))
      .catch((e) => setMsg(e.message));

  const reset = () => { setEditId(null); setForm(EMPTY); };

  const onImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('Uploading…');
    try {
      const url = await uploadImage(file);
      setForm((p) => ({ ...p, image: url }));
      setMsg('Image uploaded.');
    } catch (err) {
      setMsg(err.message);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.image) return setMsg('Please upload an ad image.');
    try {
      if (editId) await api(`/api/ads/${editId}`, { method: 'PUT', body: form });
      else await api('/api/ads', { method: 'POST', body: form });
      setMsg('Saved.');
      reset();
      load();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const edit = (ad) => {
    setEditId(ad._id);
    setForm({ title: ad.title, image: ad.image, linkUrl: ad.linkUrl || '', placement: ad.placement, active: ad.active, sortOrder: ad.sortOrder || 0 });
  };

  const toggle = (ad) => api(`/api/ads/${ad._id}`, { method: 'PUT', body: { active: !ad.active } }).then(load).catch((e) => setMsg(e.message));
  const remove = async (ad) => {
    if (!confirm('Delete this advertisement?')) return;
    await api(`/api/ads/${ad._id}`, { method: 'DELETE' }).then(load).catch((e) => setMsg(e.message));
  };

  return (
    <>
      <section>
        <h2>Slider settings (per placement)</h2>
        <p className="muted">Each slider rotates its ads automatically. Set autoplay and speed for each one separately.</p>
        <table className="tbl">
          <thead><tr><th>Placement</th><th>Autoplay</th><th>Seconds per ad</th><th></th></tr></thead>
          <tbody>
            {settings.map((row) => (
              <tr key={row.placement}>
                <td>{PLACES.find(([v]) => v === row.placement)?.[1] || row.placement}</td>
                <td>
                  <input type="checkbox" checked={row.autoplay} onChange={(e) => setSetting(row.placement, { autoplay: e.target.checked })} />
                </td>
                <td>
                  <input type="number" min="2" max="60" style={{ width: 80 }} value={row.intervalSec}
                    onChange={(e) => setSetting(row.placement, { intervalSec: e.target.value })} />
                </td>
                <td><button onClick={() => saveSetting(row)}>Save</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>{editId ? 'Edit advertisement' : 'Add advertisement'}</h2>
        <form className="grid-form" onSubmit={submit}>
          <input placeholder="Advertiser / campaign name" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })}>
            {PLACES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <input placeholder="Click-through URL (https://…)" value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} />
          <input type="number" placeholder="Order" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) || 0 })} />
          <label className="muted" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active
          </label>
          <input type="file" accept="image/*,.gif" onChange={onImage} />
          {form.image && <img className="ad-thumb" src={mediaUrl(form.image)} alt="" />}
          <div className="actions">
            <button className="btn">{editId ? 'Save changes' : 'Add advertisement'}</button>
            {editId && <button type="button" className="ghost" onClick={reset}>Cancel</button>}
          </div>
        </form>
        {msg && <p className="msg">{msg}</p>}
      </section>

      <section>
        <h2>Advertisements ({list.length})</h2>
        {list.length === 0 ? <p className="muted">No advertisements yet.</p> : (
          <table className="tbl">
            <thead><tr><th>Preview</th><th>Name</th><th>Placement</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map((ad) => (
                <tr key={ad._id}>
                  <td><img className="ad-thumb" src={mediaUrl(ad.image)} alt="" /></td>
                  <td>{ad.title}</td>
                  <td>{PLACES.find(([v]) => v === ad.placement)?.[1]}</td>
                  <td><span className={`badge ${ad.active ? 'published' : 'off'}`}>{ad.active ? 'live' : 'paused'}</span></td>
                  <td className="actions">
                    <button onClick={() => edit(ad)}>Edit</button>
                    <button onClick={() => toggle(ad)}>{ad.active ? 'Pause' : 'Activate'}</button>
                    <button className="danger" onClick={() => remove(ad)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
