import { Link as RouterLink, Outlet } from 'react-router-dom';
import {
  Button, EmptyState, Heading, VStack
} from '@chakra-ui/react';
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
      <EmptyState.Root role="alert">
        <EmptyState.Content>
          <VStack textAlign="center">
            <Heading as="h1" size="xl">Not authorised</Heading>
            <EmptyState.Description>This page is only available to admins.</EmptyState.Description>
          </VStack>
          <Button asChild variant="outline" size="sm">
            <RouterLink to="/account">Back to your account</RouterLink>
          </Button>
        </EmptyState.Content>
      </EmptyState.Root>
    );
  }
  return <Outlet />;
};

export default RequireRole;
