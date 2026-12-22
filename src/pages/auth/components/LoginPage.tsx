import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { isRecord } from 'common/types';
import { useAuth } from 'pages/auth/AuthProvider';
import { DEMO_ACCOUNTS } from 'pages/auth/constants';
import SessionSplash from 'pages/auth/components/SessionSplash';
import 'pages/auth/auth.css';

/** Router state is untyped (`unknown`), so the "from" location is narrowed before use. */
const getRedirectTarget = (state: unknown): string => {
  if (isRecord(state) && isRecord(state.from) && typeof state.from.pathname === 'string') {
    const search = typeof state.from.search === 'string' ? state.from.search : '';
    return `${state.from.pathname}${search}`;
  }
  return '/account';
};

const LoginPage = () => {
  const {
    status, expired, login
  } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const redirectTo = getRedirectTarget(location.state);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (status === 'restoring') return <SessionSplash />;
  if (status === 'authenticated' && !submitting) return <Navigate to={redirectTo} replace />;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-login">
      <h1>Log in</h1>
      {expired && <p className="auth-notice" role="status">Your session has expired. Please log in again.</p>}
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={submitting || !username || !password}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="auth-demo">
        Demo accounts:
        {DEMO_ACCOUNTS.map((a) => (
          <button
            key={a.username}
            type="button"
            className="auth-demo__fill"
            onClick={() => { setUsername(a.username); setPassword(a.password); }}
          >
            {`${a.label} (${a.username} / ${a.password})`}
          </button>
        ))}
      </p>
    </section>
  );
};

export default LoginPage;
