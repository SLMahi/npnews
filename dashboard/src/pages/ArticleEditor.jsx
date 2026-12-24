import { useEffect, useState } from 'react';
import { api, uploadImage, mediaUrl, ROLE } from '../api.js';

const EMPTY = {
  title: '', titleEn: '', summary: '', summaryEn: '', body: '', bodyEn: '',
  highlight: '', highlightEn: '', category: 'business', coverImage: '', coverCaption: '', coverCaptionEn: '',
  images: [], status: 'draft', featured: false, justIn: false, author: '',
};

export default function ArticleEditor({ id, onDone }) {
  const [f, setF] = useState(EMPTY);
  const [authors, setAuthors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [cats, setCats] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api('/api/categories/all').then((list) => setCats(list.filter((c) => c.active).map((c) => [c.key, c.nameEn || c.nameNe]))).catch(() => {});
    if (ROLE === 'admin') {
      Promise.all([api('/api/auth/me'), api('/api/writers')])
        .then(([me, writers]) => setAuthors([
          { id: me.user.id, name: `${me.user.name} (admin)` },
          ...writers.map((w) => ({ id: w.id, name: w.name })),
        ]))
        .catch(() => {});
    }
    if (id) {
      api(`/api/articles/manage/${id}`)
        .then((a) => setF({ ...EMPTY, ...a, author: String(a.author), images: a.images || [] }))
        .catch((e) => setMsg(e.message));
    }
  }, [id]);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setF((p) => ({ ...p, [key]: value }));
  };

  const onCover = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('Uploading image…');
    try {
      const url = await uploadImage(file);
      setF((p) => ({ ...p, coverImage: url }));
      setMsg('');
    } catch (err) {
      setMsg(err.message);
    }
  };

  const addSubImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('Uploading image…');
    try {
      const url = await uploadImage(file);
      setF((p) => ({ ...p, images: [...p.images, { url, caption: '', captionEn: '', afterParagraph: 0 }] }));
      setMsg('');
    } catch (err) {
      setMsg(err.message);
    }
    e.target.value = '';
  };

  const updImg = (i, key, value) =>
    setF((p) => ({ ...p, images: p.images.map((im, j) => (j === i ? { ...im, [key]: value } : im)) }));
  const delImg = (i) => setF((p) => ({ ...p, images: p.images.filter((_, j) => j !== i) }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      if (id) await api(`/api/articles/manage/${id}`, { method: 'PUT', body: f });
      else await api('/api/articles/manage', { method: 'POST', body: f });
      onDone();
    } catch (err) {
      setMsg(err.message);
      setBusy(false);
    }
  };

  return (
    <section>
      <form className="editor" onSubmit={save}>
        <div className="row-between">
          <h2>{id ? 'Edit article' : 'New article'}</h2>
          <button type="button" className="ghost" onClick={onDone}>← Back to list</button>
        </div>
        {msg && <p className="err">{msg}</p>}

        <div className="two">
          <label>Title (Nepali)<input required value={f.title} onChange={set('title')} /></label>
          <label>Title (English, optional)<input value={f.titleEn} onChange={set('titleEn')} /></label>
        </div>
        <div className="two">
          <label>Category
            <select value={f.category} onChange={set('category')}>
              {cats.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label>Status
            <select value={f.status} onChange={set('status')}>
              <option value="draft">Draft (hidden from readers)</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>

        {ROLE === 'admin' && (
          <div className="two">
            <label>Author
              <select value={f.author} onChange={set('author')}>
                <option value="">— select —</option>
                {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </label>
            <div className="checks">
              <label><input type="checkbox" checked={f.featured} onChange={set('featured')} /> Featured (homepage carousel)</label>
              <label><input type="checkbox" checked={f.justIn} onChange={set('justIn')} /> Just In</label>
            </div>
          </div>
        )}

        <div className="two">
          <label>Summary (Nepali)<textarea rows={2} value={f.summary} onChange={set('summary')} /></label>
          <label>Summary (English)<textarea rows={2} value={f.summaryEn} onChange={set('summaryEn')} /></label>
        </div>
        <div className="two">
          <label>Story (Nepali) — separate paragraphs with an empty line
            <textarea rows={14} required value={f.body} onChange={set('body')} />
          </label>
          <label>Story (English, optional)
            <textarea rows={14} value={f.bodyEn} onChange={set('bodyEn')} />
          </label>
        </div>
        <div className="two">
          <label>Highlight quote (Nepali) — shown as a pull quote in the story
            <textarea rows={2} value={f.highlight} onChange={set('highlight')} />
          </label>
          <label>Highlight quote (English)
            <textarea rows={2} value={f.highlightEn} onChange={set('highlightEn')} />
          </label>
        </div>

        <fieldset>
          <legend>Main story image (top of article)</legend>
          {f.coverImage && <img className="preview" src={mediaUrl(f.coverImage)} alt="" />}
          <input type="file" accept="image/*" onChange={onCover} />
          <div className="two">
            <input placeholder="Caption (Nepali)" value={f.coverCaption} onChange={set('coverCaption')} />
            <input placeholder="Caption (English)" value={f.coverCaptionEn} onChange={set('coverCaptionEn')} />
          </div>
        </fieldset>

        <fieldset>
          <legend>Sub images (inside the story)</legend>
          {f.images.map((im, i) => (
            <div className="subimg" key={i}>
              {im.url ? <img className="thumb" src={mediaUrl(im.url)} alt="" /> : <span />}
              <input placeholder="Caption (Nepali)" value={im.caption || ''} onChange={(e) => updImg(i, 'caption', e.target.value)} />
              <input placeholder="Caption (English)" value={im.captionEn || ''} onChange={(e) => updImg(i, 'captionEn', e.target.value)} />
              <label>Show after paragraph no.
                <input type="number" min="1" value={(im.afterParagraph ?? 0) + 1}
                  onChange={(e) => updImg(i, 'afterParagraph', Math.max(0, Number(e.target.value) - 1 || 0))} />
              </label>
              <button type="button" className="danger" onClick={() => delImg(i)}>Remove</button>
            </div>
          ))}
          <input type="file" accept="image/*" onChange={addSubImage} />
        </fieldset>

        <div>
          <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save article'}</button>
        </div>
      </form>
    </section>
  );
}
