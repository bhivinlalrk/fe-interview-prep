import { fetchAdminStats } from 'pages/auth/authApi';
import { useAuthedRequest } from 'pages/auth/useAuthedRequest';
import 'pages/auth/auth.css';

const AdminPage = () => {
  const stats = useAuthedRequest(fetchAdminStats);

  return (
    <section>
      <h1>Admin dashboard</h1>
      {stats.status === 'loading' && <p role="status">Loading stats…</p>}
      {stats.status === 'error' && <p className="error" role="alert">{stats.message}</p>}
      {stats.status === 'success' && (
        <dl className="auth-stats" aria-label="Admin stats">
          <div>
            <dt>Users</dt>
            <dd>{stats.data.totalUsers}</dd>
          </div>
          <div>
            <dt>Orders</dt>
            <dd>{stats.data.totalOrders}</dd>
          </div>
          <div>
            <dt>Revenue</dt>
            <dd>{`$${stats.data.revenue}`}</dd>
          </div>
        </dl>
      )}
    </section>
  );
};

export default AdminPage;
