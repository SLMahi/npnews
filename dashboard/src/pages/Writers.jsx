import { useEffect, useState } from 'react';
import { api } from '../api.js';

const EMPTY = { name: '', email: '', password: '', bio: '' };

// Admin only: add / modify / deactivate / delete writer accounts
export default function Writers() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => api('/api/writers').then(setList).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, []);

  const reset = () => { setEditId(null); setForm(EMPTY); };

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      if (editId) {
        const body = { ...form };
        if (!body.password) delete body.password;
        await api(`/api/writers/${editId}`, { method: 'PUT', body });
        setMsg('Writer updated.');
      } else {
        await api('/api/writers', { method: 'POST', body: form });
        setMsg('Writer added.');
      }
      reset();
      load();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const edit = (w) => {
    setEditId(w.id);
    setForm({ name: w.name, email: w.email, bio: w.bio || '', password: '' });
  };

  const toggleActive = (w) =>
    api(`/api/writers/${w.id}`, { method: 'PUT', body: { active: !w.active } }).then(load).catch((e) => setMsg(e.message));

  const remove = async (w) => {
    if (!confirm(`Delete writer ${w.name}?`)) return;
    try {
      await api(`/api/writers/${w.id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <>
      <section>
        <h2>{editId ? 'Edit writer' : 'Add writer'}</h2>
        <form className="grid-form" onSubmit={submit}>
          <input placeholder="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input type="email" placeholder="Email (login)" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input type="password" placeholder={editId ? 'New password (optional)' : 'Password (min 8 characters)'}
            required={!editId} minLength={editId ? 0 : 8} value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input placeholder="Short bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          <div className="actions">
            <button className="btn">{editId ? 'Save changes' : 'Add writer'}</button>
            {editId && <button type="button" className="ghost" onClick={reset}>Cancel</button>}
          </div>
        </form>
        {msg && <p className="msg">{msg}</p>}
      </section>

      <section>
        <h2>Writers ({list.length})</h2>
        {list.length === 0 ? <p className="muted">No writers yet.</p> : (
          <table className="tbl">
            <thead><tr><th>Name</th><th>Email</th><th>Articles</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map((w) => (
                <tr key={w.id}>
                  <td>{w.name}</td>
                  <td>{w.email}</td>
                  <td>{w.articles}</td>
                  <td><span className={`badge ${w.active ? 'published' : 'off'}`}>{w.active ? 'active' : 'disabled'}</span></td>
                  <td className="actions">
                    <button onClick={() => edit(w)}>Edit</button>
                    <button onClick={() => toggleActive(w)}>{w.active ? 'Disable' : 'Enable'}</button>
                    <button className="danger" onClick={() => remove(w)}>Delete</button>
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
