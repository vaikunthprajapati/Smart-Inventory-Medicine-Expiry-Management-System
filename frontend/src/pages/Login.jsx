import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { authed, login, signup } = useAuth();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('signin');
  const [notice, setNotice] = useState('');

  if (authed) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    if (!u.trim() || !p) return setErr('Enter both username and password.');
    if (mode === 'signup' && p.length < 6) return setErr('Password must be at least 6 characters.');
    setBusy(true);
    setErr('');
    setNotice('');
    try {
      if (mode === 'signup') {
        await signup(u.trim(), p);
        setNotice('Account created. Sign in to continue.');
        setMode('signin');
      } else {
        await login(u.trim(), p);
      }
    } catch (error) {
      setErr(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <div className="login-art">
        <h1>Know what's on the shelf, and what's about to expire.</h1>
        <p>Stock, batches, sales and expiry dates in one place.</p>
      </div>
      <form className="login-form" onSubmit={submit} noValidate>
        <h2>{mode === 'signup' ? 'Create account' : 'Sign in'}</h2>
        <label className="field">Username<input value={u} onChange={(event) => setU(event.target.value)} autoComplete="username" /></label>
        <label className="field">Password<input type="password" value={p} onChange={(event) => setP(event.target.value)} autoComplete="current-password" /></label>
        {err && <div className="alert" role="alert">{err}</div>}
        {notice && <div className="hint" role="status">{notice}</div>}
        <button className="btn primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}</button>
        <button type="button" className="btn ghost" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setErr(''); setNotice(''); }}>
          {mode === 'signup' ? 'Already have an account? Sign in' : 'Create an account'}
        </button>
        {import.meta.env.VITE_USE_MOCKS === 'true' && <p className="hint">Demo mode: admin / admin123</p>}
      </form>
    </div>
  );
}
