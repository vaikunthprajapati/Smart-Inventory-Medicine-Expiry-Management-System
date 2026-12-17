import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Login() {
  const { authed, login } = useAuth();
  const [u, setU] = useState(''); const [p, setP] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  if (authed) return <Navigate to="/" replace />;
  const submit = async (e) => {
    e.preventDefault();
    if (!u.trim() || !p) return setErr('Enter both username and password.');
    setBusy(true); setErr('');
    try { await login(u.trim(), p); } catch (x) { setErr(x.message); setBusy(false); }
  };
  return (
    <div className="login">
      <div className="login-art">
        <h1>Know what's on the shelf, and what's about to expire.</h1>
        <p>Stock, batches, sales and expiry dates in one place.</p>
      </div>
      <form className="login-form" onSubmit={submit} noValidate>
        <h2>Admin sign in</h2>
        <label className="field">Username<input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" /></label>
        <label className="field">Password<input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" /></label>
        {err && <div className="alert" role="alert">{err}</div>}
        <button className="btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        {import.meta.env.VITE_USE_MOCKS === 'true' && <p className="hint">Demo mode: admin / admin123</p>}
      </form>
    </div>
  );
}
