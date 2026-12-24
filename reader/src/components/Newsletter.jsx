import { useState } from 'react';
import { postJSON } from '../api.js';
import { useApp } from '../context.jsx';

export default function Newsletter({ variant = 'box' }) {
  const { t } = useApp();
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await postJSON('/api/subscribe', { email });
      setMsg(t.subscribed);
      setEmail('');
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <form className={`newsletter ${variant === 'banner' ? 'banner' : ''}`} onSubmit={submit}>
      {variant === 'banner' && <p className="nl-text">{t.newsletterText}</p>}
      <input
        type="email"
        required
        value={email}
        placeholder={t.emailPh}
        aria-label={t.email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button type="submit">{t.subscribe}</button>
      {msg && <p className="nl-msg">{msg}</p>}
    </form>
  );
}
