import { Link, Outlet } from 'react-router-dom';
import { useAuth } from 'pages/auth/AuthProvider';
import type { Role } from 'pages/auth/types';

interface RequireRoleProps {
  requiredRole: Role;
}

/** Nested inside RequireAuth, so a user is always present here. The server checks the role too. */
const RequireRole = ({ requiredRole }: RequireRoleProps) => {
  const { user } = useAuth();

  if (user?.role !== requiredRole) {
    return (
      <section role="alert">
        <h1>Not authorised</h1>
        <p>This page is only available to admins.</p>
        <Link to="/account">Back to your account</Link>
      </section>
    );
  }
  return <Outlet />;
};

export default RequireRole;
