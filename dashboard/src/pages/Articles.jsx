import { useEffect, useState } from 'react';
import { api, ROLE } from '../api.js';
import ArticleEditor from './ArticleEditor.jsx';

const isAdmin = ROLE === 'admin';

// Lists articles (writer: own only, admin: all). editing = null | 'new' | { id }
export default function Articles() {
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [catLabel, setCatLabel] = useState({});

  const load = () => api('/api/articles/manage/list').then(setList).catch((e) => setMsg(e.message));
  useEffect(() => {
    api('/api/categories/all')
      .then((c) => setCatLabel(Object.fromEntries(c.map((x) => [x.key, x.nameEn || x.nameNe]))))
      .catch(() => {});
  }, []);
  useEffect(() => { load(); }, []);

  const toggleFlag = (a, key) =>
    api(`/api/articles/manage/${a._id}`, { method: 'PUT', body: { [key]: !a[key] } }).then(load).catch((e) => setMsg(e.message));

  const remove = async (a) => {
    if (!confirm(`Delete "${a.title}"? This also deletes its comments.`)) return;
    try {
      await api(`/api/articles/manage/${a._id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      setMsg(e.message);
    }
  };

  if (editing) {
    return <ArticleEditor id={editing.id} onDone={() => { setEditing(null); load(); }} />;
  }

  return (
    <section>
      <div className="row-between">
        <h2>{isAdmin ? 'All articles' : 'My articles'}</h2>
        <button className="btn" onClick={() => setEditing('new')}>+ New article</button>
      </div>
      {msg && <p className="err">{msg}</p>}
      {!list ? (
        <p className="muted">Loading…</p>
      ) : list.length === 0 ? (
        <p className="muted">No articles yet. Click “New article” to start.</p>
      ) : (
        <table className="tbl">
          <thead>
            <tr>
              <th>Title</th><th>Category</th>
              {isAdmin && <th>Author</th>}
              <th>Status</th>
              {isAdmin && <th>Featured</th>}
              {isAdmin && <th>Just In</th>}
              <th>Views</th><th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a._id}>
                <td>{a.title}{a.titleEn && <div className="muted">{a.titleEn}</div>}</td>
                <td>{catLabel[a.category] || a.category}</td>
                {isAdmin && <td>{a.author?.name}</td>}
                <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                {isAdmin && <td><input type="checkbox" checked={a.featured} onChange={() => toggleFlag(a, 'featured')} /></td>}
                {isAdmin && <td><input type="checkbox" checked={a.justIn} onChange={() => toggleFlag(a, 'justIn')} /></td>}
                <td>{a.views}</td>
                <td className="actions">
                  <button onClick={() => setEditing({ id: a._id })}>Edit</button>
                  <button className="danger" onClick={() => remove(a)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
