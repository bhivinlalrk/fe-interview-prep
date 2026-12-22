import { useAuth } from 'pages/auth/AuthProvider';
import { fetchOrders } from 'pages/auth/authApi';
import { useAuthedRequest } from 'pages/auth/useAuthedRequest';
import SessionPanel from 'pages/auth/components/SessionPanel';
import 'pages/auth/auth.css';

const AccountPage = () => {
  const { user } = useAuth();
  const orders = useAuthedRequest(fetchOrders);

  return (
    <section className="auth-page">
      <div>
        <h1>{`Hello, ${user?.name ?? ''}`}</h1>
        <p>{`Signed in as ${user?.username ?? ''} (${user?.role ?? ''})`}</p>
        <h2>Your orders</h2>
        {orders.status === 'loading' && <p role="status">Loading orders…</p>}
        {orders.status === 'error' && <p className="error" role="alert">{orders.message}</p>}
        {orders.status === 'success' && (
          <ul aria-label="Orders" className="auth-orders">
            {orders.data.map((o) => (
              <li key={o.id}>
                <strong>{o.item}</strong>
                {` · $${o.total} · ${o.status}`}
              </li>
            ))}
          </ul>
        )}
      </div>
      <SessionPanel isAdmin={user?.role === 'admin'} />
    </section>
  );
};

export default AccountPage;
