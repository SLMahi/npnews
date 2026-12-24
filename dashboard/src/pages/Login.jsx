import { useState } from 'react';
import { api, ROLE, tokenKey } from '../api.js';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const r = await api('/api/auth/login', { method: 'POST', body: { email, password } });
      if (r.user.role !== ROLE) {
        throw new Error(ROLE === 'admin' ? 'This login is for administrators only.' : 'This login is for writers only.');
      }
      localStorage.setItem(tokenKey, r.token);
      onLogin(r.user);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1>{ROLE === 'admin' ? 'Admin Login' : 'Writer Login'}</h1>
        <p className="muted">NP News {ROLE === 'admin' ? 'administration' : 'newsroom'} panel</p>
        <form onSubmit={submit}>
          <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>Password<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          {err && <p className="err">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Logging in…' : 'Log In'}</button>
        </form>
      </div>
    </div>
  );
}
