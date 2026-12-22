import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert, Button, Card, Field, Heading, Input, Stack
} from '@chakra-ui/react';
import { isRecord } from 'common/types';
import { useAuth } from 'pages/auth/AuthProvider';
import { DEMO_ACCOUNTS } from 'pages/auth/constants';
import SessionSplash from 'pages/auth/components/SessionSplash';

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
    <section className="mx-auto max-w-sm space-y-4">
      <Heading as="h1" size="2xl">Log in</Heading>
      {expired && (
        <Alert.Root status="warning" role="status">
          <Alert.Indicator />
          <Alert.Title>Your session has expired. Please log in again.</Alert.Title>
        </Alert.Root>
      )}
      <Card.Root asChild>
        <form onSubmit={handleSubmit} noValidate>
          <Card.Body>
            <Stack gap="4">
              <Field.Root required>
                <Field.Label>Username</Field.Label>
                <Input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
              </Field.Root>
              <Field.Root required>
                <Field.Label>Password</Field.Label>
                <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </Field.Root>
              {error && (
                <Alert.Root status="error" role="alert" size="sm">
                  <Alert.Indicator />
                  <Alert.Title>{error}</Alert.Title>
                </Alert.Root>
              )}
              <Button type="submit" colorPalette="blue" width="full" disabled={submitting || !username || !password}>
                {submitting ? 'Logging in…' : 'Log in'}
              </Button>
            </Stack>
          </Card.Body>
        </form>
      </Card.Root>
      <div className="space-y-1 text-sm text-gray-600">
        <p>Demo accounts:</p>
        {DEMO_ACCOUNTS.map((a) => (
          <Button
            key={a.username}
            variant="plain"
            size="sm"
            colorPalette="blue"
            color="colorPalette.fg"
            display="block"
            px="0"
            onClick={() => { setUsername(a.username); setPassword(a.password); }}
          >
            {`${a.label} (${a.username} / ${a.password})`}
          </Button>
        ))}
      </div>
    </section>
  );
};

export default LoginPage;
