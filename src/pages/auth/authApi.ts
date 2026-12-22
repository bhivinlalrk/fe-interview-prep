import { isRecord } from 'common/types';
import { ApiError, apiFetch } from 'pages/auth/apiClient';
import { API_PATHS } from 'pages/auth/constants';
import { tokenStore } from 'pages/auth/tokenStore';
import type {
  AdminStats, LoginResponse, Order, User
} from 'pages/auth/types';

export const isUser = (v: unknown): v is User => (
  isRecord(v)
  && typeof v.id === 'number'
  && typeof v.username === 'string'
  && typeof v.name === 'string'
  && (v.role === 'admin' || v.role === 'user')
);

const isOrder = (v: unknown): v is Order => (
  isRecord(v)
  && typeof v.id === 'string'
  && typeof v.item === 'string'
  && typeof v.total === 'number'
  && (v.status === 'pending' || v.status === 'shipped' || v.status === 'delivered')
);

const isOrderList = (v: unknown): v is Order[] => Array.isArray(v) && v.every(isOrder);

const isAdminStats = (v: unknown): v is AdminStats => (
  isRecord(v)
  && typeof v.totalUsers === 'number'
  && typeof v.totalOrders === 'number'
  && typeof v.revenue === 'number'
);

const isLoginResponse = (v: unknown): v is LoginResponse => (
  isRecord(v) && typeof v.accessToken === 'string' && typeof v.refreshToken === 'string' && isUser(v.user)
);

/** Login is a plain fetch: a 401 here means wrong credentials, not an expired token. */
export const login = async (username: string, password: string): Promise<User> => {
  const res = await fetch(new URL(API_PATHS.login, window.location.origin), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message = isRecord(body) && typeof body.message === 'string' ? body.message : 'Login failed';
    throw new ApiError(res.status, message);
  }
  if (!isLoginResponse(body)) throw new ApiError(res.status, 'Unexpected response from server');
  tokenStore.setSession(body);
  return body.user;
};

// `signal` lets a component cancel its request when it unmounts.
export const fetchMe = (signal?: AbortSignal) => apiFetch(API_PATHS.me, isUser, { signal });
export const fetchOrders = (signal?: AbortSignal) => apiFetch(API_PATHS.orders, isOrderList, { signal });
export const fetchAdminStats = (signal?: AbortSignal) => apiFetch(API_PATHS.adminStats, isAdminStats, { signal });
