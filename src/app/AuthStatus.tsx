import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Badge, Button, Text } from '@chakra-ui/react';
import { useAuth } from 'pages/auth/AuthProvider';

const AuthStatus = () => {
  const { status, user, logout } = useAuth();
  const navigate = useNavigate();

  if (status === 'restoring') return null;

  return (
    <div className="ml-auto flex items-center gap-3">
      {user ? (
        <>
          <Text textStyle="sm">{user.name}</Text>
          <Badge colorPalette={user.role === 'admin' ? 'red' : 'gray'}>{user.role}</Badge>
          <Button
            size="xs"
            variant="outline"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
          >
            Log out
          </Button>
        </>
      ) : (
        <Button asChild size="xs" colorPalette="blue">
          <RouterLink to="/login">Log in</RouterLink>
        </Button>
      )}
    </div>
  );
};

export default AuthStatus;
