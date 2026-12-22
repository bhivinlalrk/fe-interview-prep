import {
  Alert, Badge, Card, Heading, HStack, Spinner, Text
} from '@chakra-ui/react';
import { useAuth } from 'pages/auth/AuthProvider';
import { fetchOrders } from 'pages/auth/authApi';
import { useAuthedRequest } from 'pages/auth/useAuthedRequest';
import type { Order } from 'pages/auth/types';
import SessionPanel from 'pages/auth/components/SessionPanel';

const STATUS_COLORS: Record<Order['status'], string> = {
  pending: 'orange',
  shipped: 'blue',
  delivered: 'green'
};

const AccountPage = () => {
  const { user } = useAuth();
  const orders = useAuthedRequest(fetchOrders);

  return (
    <section className="grid items-start gap-6 md:grid-cols-[1fr_300px]">
      <div className="space-y-4">
        <div>
          <Heading as="h1" size="2xl">{`Hello, ${user?.name ?? ''}`}</Heading>
          <Text color="fg.muted">{`Signed in as ${user?.username ?? ''} (${user?.role ?? ''})`}</Text>
        </div>
        <Heading as="h2" size="md">Your orders</Heading>
        {orders.status === 'loading' && (
          <HStack role="status" color="fg.muted">
            <Spinner size="sm" />
            <Text>Loading orders…</Text>
          </HStack>
        )}
        {orders.status === 'error' && (
          <Alert.Root status="error" role="alert">
            <Alert.Indicator />
            <Alert.Title>{orders.message}</Alert.Title>
          </Alert.Root>
        )}
        {orders.status === 'success' && (
          <Card.Root>
            <ul aria-label="Orders" className="divide-y divide-gray-200">
              {orders.data.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <Text fontWeight="medium">{o.item}</Text>
                    <Text textStyle="xs" color="fg.muted">{o.id}</Text>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge colorPalette={STATUS_COLORS[o.status]}>{o.status}</Badge>
                    <Text fontWeight="semibold">{`$${o.total}`}</Text>
                  </div>
                </li>
              ))}
            </ul>
          </Card.Root>
        )}
      </div>
      <SessionPanel isAdmin={user?.role === 'admin'} />
    </section>
  );
};

export default AccountPage;
