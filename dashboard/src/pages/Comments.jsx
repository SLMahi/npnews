import { useEffect, useState } from 'react';
import { api, READER } from '../api.js';

// Admin only: approve / unapprove / delete reader comments
export default function Comments() {
  const [status, setStatus] = useState('pending');
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState('');

  const load = () => api(`/api/comments/manage?status=${status}`).then(setList).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, [status]);

  const toggle = (c) =>
    api(`/api/comments/manage/${c._id}`, { method: 'PATCH', body: { approved: !c.approved } }).then(load).catch((e) => setMsg(e.message));

  const remove = async (c) => {
    if (!confirm('Delete this comment permanently?')) return;
    await api(`/api/comments/manage/${c._id}`, { method: 'DELETE' }).then(load).catch((e) => setMsg(e.message));
  };

  return (
    <section>
      <div className="row-between">
        <h2>Reader comments</h2>
        <select style={{ width: 'auto' }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="pending">Pending approval</option>
          <option value="approved">Approved</option>
          <option value="all">All</option>
        </select>
      </div>
      {msg && <p className="err">{msg}</p>}
      {list.length === 0 && <p className="muted">No comments here.</p>}
      {list.map((c) => (
        <div key={c._id} style={{ borderBottom: '1px solid var(--line)', padding: '12px 0' }}>
          <div>
            <strong>{c.name}</strong> on <em>{c.article?.titleEn || c.article?.title || 'Deleted article'}</em>{' '}
            <span className={`badge ${c.approved ? 'approved' : 'pending'}`}>{c.approved ? 'approved' : 'pending'}</span>
          </div>
          <p>{c.message}</p>
          <div className="actions">
            <button onClick={() => toggle(c)}>{c.approved ? 'Unapprove' : 'Approve'}</button>
            <button className="danger" onClick={() => remove(c)}>Delete</button>
            {c.article?.slug && READER && (
              <a href={`${READER}/article/${encodeURIComponent(c.article.slug)}`} target="_blank" rel="noreferrer">View article</a>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
