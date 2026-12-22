import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from 'pages/auth/AuthProvider';

const AuthStatus = () => {
  const { status, user, logout } = useAuth();
  const navigate = useNavigate();

  if (status === 'restoring') return null;
  if (!user) return <div className="layout__auth"><Link to="/login">Log in</Link></div>;

  return (
    <div className="layout__auth">
      <span>{`${user.name} (${user.role})`}</span>
      <button
        type="button"
        onClick={() => {
          logout();
          navigate('/login', { replace: true });
        }}
      >
        Log out
      </button>
    </div>
  );
};

export default AuthStatus;
