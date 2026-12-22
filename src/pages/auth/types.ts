export type Role = 'admin' | 'user';

export interface User {
  id: number;
  username: string;
  name: string;
  role: Role;
}

export interface Order {
  id: string;
  item: string;
  total: number;
  status: 'pending' | 'shipped' | 'delivered';
}

export interface AdminStats {
  totalUsers: number;
  totalOrders: number;
  revenue: number;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RefreshResponse {
  accessToken: string;
}

export type TokenType = 'access' | 'refresh';

export interface TokenPayload {
  sub: number;
  role: Role;
  type: TokenType;
  /** Expiry as epoch milliseconds. */
  exp: number;
}

export type AuthStatus = 'restoring' | 'authenticated' | 'anonymous';
