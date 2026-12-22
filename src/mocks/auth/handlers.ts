import { HttpResponse, delay, http } from 'msw';
import { isRecord } from 'common/types';
import { ORDERS, USERS, toPublicUser } from 'mocks/auth/db';
import { issueToken, verifyToken } from 'mocks/auth/tokens';
import type { AdminStats } from 'pages/auth/types';

/** Counters the tests (and the dev panel) read to prove there was a single refresh. */
export const mockAuthStats = { refreshCalls: 0 };

const LATENCY_MS = 150;

const unauthorized = (message: string) => HttpResponse.json({ message }, { status: 401 });

/** Reads and verifies `Authorization: Bearer <access token>`. */
const authenticate = (request: Request) => {
  const header = request.headers.get('Authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  return verifyToken(token, 'access');
};

// '*/api/...' matches any origin, so the same handlers work in the browser and in Node tests.
export const authHandlers = [
  http.post('*/api/auth/login', async ({ request }) => {
    await delay(LATENCY_MS);
    const body: unknown = await request.json().catch(() => null);
    const user = isRecord(body)
      ? USERS.find((u) => u.username === body.username && u.password === body.password)
      : undefined;
    if (!user) return unauthorized('Invalid username or password');
    return HttpResponse.json({
      accessToken: issueToken(user.id, user.role, 'access'),
      refreshToken: issueToken(user.id, user.role, 'refresh'),
      user: toPublicUser(user)
    });
  }),

  http.post('*/api/auth/refresh', async ({ request }) => {
    mockAuthStats.refreshCalls += 1;
    await delay(LATENCY_MS);
    const body: unknown = await request.json().catch(() => null);
    const payload = isRecord(body) && typeof body.refreshToken === 'string'
      ? verifyToken(body.refreshToken, 'refresh')
      : null;
    if (!payload) return unauthorized('Refresh token expired or invalid');
    return HttpResponse.json({ accessToken: issueToken(payload.sub, payload.role, 'access') });
  }),

  http.get('*/api/me', async ({ request }) => {
    await delay(LATENCY_MS);
    const auth = authenticate(request);
    const user = auth && USERS.find((u) => u.id === auth.sub);
    if (!user) return unauthorized('Access token expired or invalid');
    return HttpResponse.json(toPublicUser(user));
  }),

  http.get('*/api/orders', async ({ request }) => {
    await delay(LATENCY_MS);
    const auth = authenticate(request);
    if (!auth) return unauthorized('Access token expired or invalid');
    return HttpResponse.json(ORDERS[auth.sub] ?? []);
  }),

  http.get('*/api/admin/stats', async ({ request }) => {
    await delay(LATENCY_MS);
    const auth = authenticate(request);
    if (!auth) return unauthorized('Access token expired or invalid');
    if (auth.role !== 'admin') return HttpResponse.json({ message: 'Admins only' }, { status: 403 });
    const orders = Object.values(ORDERS).flat();
    const stats: AdminStats = {
      totalUsers: USERS.length,
      totalOrders: orders.length,
      revenue: orders.reduce((sum, o) => sum + o.total, 0)
    };
    return HttpResponse.json(stats);
  })
];
