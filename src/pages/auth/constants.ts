export const REFRESH_TOKEN_KEY = 'q5.refreshToken';

export const API_PATHS = {
  login: '/api/auth/login',
  refresh: '/api/auth/refresh',
  me: '/api/me',
  orders: '/api/orders',
  adminStats: '/api/admin/stats'
} as const;

export const DEMO_ACCOUNTS = [
  { username: 'admin', password: 'admin123', label: 'Admin' },
  { username: 'user', password: 'user123', label: 'User' }
] as const;
