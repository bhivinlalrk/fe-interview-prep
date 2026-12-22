import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  Alert, Button, Card, Field, Heading, Input, Stack
} from '@chakra-ui/react';
import { isRecord } from 'common/types';
import { useAuth } from 'pages/auth/AuthProvider';
import { DEMO_ACCOUNTS } from 'pages/auth/constants';
import { loginSchema, type LoginValues } from 'pages/auth/validate';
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
  const { status, expired, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const redirectTo = getRedirectTarget(location.state);

  const {
    register, handleSubmit, setValue, setError, formState: { errors, isSubmitting }
  } = useForm<LoginValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onTouched'
  });

  if (status === 'restoring') return <SessionSplash />;
  // While submitting, the submit handler does the redirect itself.
  if (status === 'authenticated' && !isSubmitting) return <Navigate to={redirectTo} replace />;

  // `values` has already passed the yup schema (username is trimmed).
  const onSubmit = async (values: LoginValues) => {
    try {
      await login(values.username, values.password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      // A server-side failure isn't tied to one field, so it goes on the form root.
      setError('root.server', { message: err instanceof Error ? err.message : 'Login failed' });
    }
  };

  const fillDemo = (username: string, password: string) => {
    setValue('username', username, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
  };

  const serverError = errors.root?.server?.message;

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
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Card.Body>
            <Stack gap="4">
              <Field.Root invalid={Boolean(errors.username)}>
                <Field.Label>Username</Field.Label>
                <Input autoComplete="username" {...register('username')} />
                <Field.ErrorText role="alert">{errors.username?.message}</Field.ErrorText>
              </Field.Root>
              <Field.Root invalid={Boolean(errors.password)}>
                <Field.Label>Password</Field.Label>
                <Input type="password" autoComplete="current-password" {...register('password')} />
                <Field.ErrorText role="alert">{errors.password?.message}</Field.ErrorText>
              </Field.Root>
              {serverError && (
                <Alert.Root status="error" role="alert" size="sm">
                  <Alert.Indicator />
                  <Alert.Title>{serverError}</Alert.Title>
                </Alert.Root>
              )}
              <Button type="submit" colorPalette="blue" width="full" disabled={isSubmitting}>
                {isSubmitting ? 'Logging in…' : 'Log in'}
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
            onClick={() => fillDemo(a.username, a.password)}
          >
            {`${a.label} (${a.username} / ${a.password})`}
          </Button>
        ))}
      </div>
    </section>
  );
};

export default LoginPage;
