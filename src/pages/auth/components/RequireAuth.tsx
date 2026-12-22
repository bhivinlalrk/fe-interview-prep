import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from 'pages/auth/AuthProvider';
import SessionSplash from 'pages/auth/components/SessionSplash';

/** Protects child routes. Logged-out users go to /login, which remembers where they were heading. */
const RequireAuth = () => {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'restoring') return <SessionSplash />;
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
};

export default RequireAuth;
