import { useEffect, useState } from 'react';
import { api, postJSON } from '../api.js';
import { useApp } from '../context.jsx';
import { SectionTitle } from './ui.jsx';
import { bsDate } from '../nepaliDate.js';

// Only approved comments are shown; new comments wait for admin approval.
export default function CommentSection({ slug }) {
  const { t, lang } = useApp();
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: '', message: '', website: '' });
  const [status, setStatus] = useState('');

  useEffect(() => {
    api(`/api/comments?slug=${encodeURIComponent(slug)}`).then(setList).catch(() => {});
  }, [slug]);

  const submit = async (e) => {
    e.preventDefault();
    setStatus('');
    try {
      await postJSON('/api/comments', { ...form, slug });
      setForm({ name: '', message: '', website: '' });
      setStatus(t.commentSent);
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <section className="comments" id="comments">
      <SectionTitle>{t.comments}</SectionTitle>
      {list.length === 0 && <p className="muted">{t.noComments}</p>}
      {list.map((c) => (
        <div className="comment-item" key={c._id}>
          <strong>{c.name}</strong> <small className="muted">{bsDate(c.createdAt, lang)}</small>
          <p>{c.message}</p>
        </div>
      ))}
      <h3>{t.leaveComment}</h3>
      <form className="comment-form" onSubmit={submit}>
        <input required minLength={2} placeholder={t.name} value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <textarea required minLength={3} maxLength={1000} placeholder={t.message} value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })} />
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })} />
        <button type="submit">{t.submitComment}</button>
        {status && <p className="nl-msg">{status}</p>}
      </form>
    </section>
  );
}
