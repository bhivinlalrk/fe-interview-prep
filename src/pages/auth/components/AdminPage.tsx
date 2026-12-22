import {
  Alert, Card, Heading, HStack, SimpleGrid, Spinner, Stat, Text
} from '@chakra-ui/react';
import { fetchAdminStats } from 'pages/auth/authApi';
import { useAuthedRequest } from 'pages/auth/useAuthedRequest';

const AdminPage = () => {
  const stats = useAuthedRequest(fetchAdminStats);

  return (
    <section className="space-y-4">
      <Heading as="h1" size="2xl">Admin dashboard</Heading>
      {stats.status === 'loading' && (
        <HStack role="status" color="fg.muted">
          <Spinner size="sm" />
          <Text>Loading stats…</Text>
        </HStack>
      )}
      {stats.status === 'error' && (
        <Alert.Root status="error" role="alert">
          <Alert.Indicator />
          <Alert.Title>{stats.message}</Alert.Title>
        </Alert.Root>
      )}
      {stats.status === 'success' && (
        <SimpleGrid columns={{ base: 1, sm: 3 }} gap="4" aria-label="Admin stats">
          {[
            ['Users', String(stats.data.totalUsers)],
            ['Orders', String(stats.data.totalOrders)],
            ['Revenue', `$${stats.data.revenue}`]
          ].map(([label, value]) => (
            <Card.Root key={label} size="sm">
              <Card.Body>
                <Stat.Root>
                  <Stat.Label>{label}</Stat.Label>
                  <Stat.ValueText>{value}</Stat.ValueText>
                </Stat.Root>
              </Card.Body>
            </Card.Root>
          ))}
        </SimpleGrid>
      )}
    </section>
  );
};

export default AdminPage;
