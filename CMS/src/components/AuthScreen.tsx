import { useId, useState } from 'react';
import { api, setAuthToken } from '../api';
import type { CmsUser } from '../types';

interface AuthScreenProps {
  onAuthenticated: (user: CmsUser) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const uid = useId();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await api.login({ username: username.trim(), password });
        setAuthToken(res.accessToken);
        onAuthenticated(res.user);
      } else {
        const res = await api.register({
          username: username.trim(),
          fullName: fullName.trim(),
          password,
        });
        setSuccessMsg(res.message);
        setPassword('');
        setMode('login');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-title">Second Take</div>
          <span className="brand-badge">Editorial CMS</span>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError(null);
              setSuccessMsg(null);
            }}
          >
            Create account
          </button>
        </div>

        {error && (
          <div className="error-banner" role="alert" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        {successMsg && (
          <div className="success-banner" role="status" style={{ marginBottom: '1rem' }}>
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <div className="field">
              <label htmlFor={`${uid}-fullname`}>Full name</label>
              <input
                id={`${uid}-fullname`}
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Clara Bennett"
              />
            </div>
          )}

          <div className="field">
            <label htmlFor={`${uid}-username`}>Username</label>
            <input
              id={`${uid}-username`}
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
            />
          </div>

          <div className="field">
            <label htmlFor={`${uid}-password`}>Password</label>
            <input
              id={`${uid}-password`}
              type="password"
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••••"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Sign in to CMS'
                : 'Request account'}
          </button>
        </form>

        <p className="auth-hint">
          {mode === 'login'
            ? 'Default admin: username "admin" · password "admin"'
            : 'New editor accounts remain pending until approved by an administrator.'}
        </p>
      </div>
    </div>
  );
}

