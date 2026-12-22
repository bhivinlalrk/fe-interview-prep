import { ApiError, apiFetch } from 'pages/auth/apiClient';
import { API_PATHS } from 'pages/auth/constants';
import {
  isAdminStats, isErrorBody, isLoginResponse, isOrderList, isUser
} from 'pages/auth/guards';
import { tokenStore } from 'pages/auth/tokenStore';
import type { User } from 'pages/auth/types';

/** Login is a plain fetch: a 401 here means wrong credentials, not an expired token. */
export const login = async (username: string, password: string): Promise<User> => {
  const res = await fetch(new URL(API_PATHS.login, window.location.origin), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message = isErrorBody(body) ? body.message : 'Login failed';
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
