import { useEffect, useState } from 'react';
import { api } from '../api.js';

const EMPTY = { key: '', nameNe: '', nameEn: '', sortOrder: 0, active: true };

// Admin only: add, edit, show/hide and delete news categories
export default function Categories() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => api('/api/categories/all').then(setList).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, []);

  const reset = () => { setEditId(null); setForm(EMPTY); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        // The English key (URL name) is fixed once created
        const { key, ...body } = form;
        await api(`/api/categories/${editId}`, { method: 'PUT', body });
      } else {
        await api('/api/categories', { method: 'POST', body: form });
      }
      setMsg('Saved. Refresh the reader site to see the change.');
      reset();
      load();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const edit = (c) => {
    setEditId(c._id);
    setForm({ key: c.key, nameNe: c.nameNe, nameEn: c.nameEn || '', sortOrder: c.sortOrder || 0, active: c.active });
  };

  const toggle = (c) => api(`/api/categories/${c._id}`, { method: 'PUT', body: { active: !c.active } }).then(load).catch((e) => setMsg(e.message));

  const remove = async (c) => {
    if (!confirm(`Delete the category "${c.nameEn || c.nameNe}"?`)) return;
    await api(`/api/categories/${c._id}`, { method: 'DELETE' }).then(() => { setMsg('Deleted.'); load(); }).catch((e) => setMsg(e.message));
  };

  return (
    <>
      <section>
        <h2>{editId ? 'Edit category' : 'Add category'}</h2>
        <form className="grid-form" onSubmit={submit}>
          <input placeholder="Nepali name (नेपाली नाम)" required value={form.nameNe} onChange={(e) => setForm({ ...form, nameNe: e.target.value })} />
          <input placeholder="English name" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
          <input placeholder="URL key, e.g. education" required disabled={!!editId} value={form.key}
            onChange={(e) => setForm({ ...form, key: e.target.value })} />
          <input type="number" placeholder="Order" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) || 0 })} />
          <label className="muted" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Show on site
          </label>
          <div className="actions">
            <button className="btn">{editId ? 'Save changes' : 'Add category'}</button>
            {editId && <button type="button" className="ghost" onClick={reset}>Cancel</button>}
          </div>
        </form>
        {msg && <p className="msg">{msg}</p>}
      </section>

      <section>
        <h2>Categories ({list.length})</h2>
        <table className="tbl">
          <thead><tr><th>Order</th><th>Nepali</th><th>English</th><th>Key</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c._id}>
                <td>{c.sortOrder}</td>
                <td>{c.nameNe}</td>
                <td>{c.nameEn}</td>
                <td><code>{c.key}</code></td>
                <td><span className={`badge ${c.active ? 'published' : 'off'}`}>{c.active ? 'shown' : 'hidden'}</span></td>
                <td className="actions">
                  <button onClick={() => edit(c)}>Edit</button>
                  <button onClick={() => toggle(c)}>{c.active ? 'Hide' : 'Show'}</button>
                  <button className="danger" onClick={() => remove(c)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
