import { decodeToken, encodePayload } from 'pages/auth/token';
import type { Role, TokenPayload, TokenType } from 'pages/auth/types';

export const ACCESS_TOKEN_TTL_MS = 30 * 1000;
export const REFRESH_TOKEN_TTL_MS = 10 * 60 * 1000;

const SECRET = 'mock-server-secret';

/** Not cryptography: just enough that an edited payload no longer verifies. */
const sign = (body: string): string => {
  let hash = 5381;
  const input = `${body}.${SECRET}`;
  for (let i = 0; i < input.length; i++) hash = ((hash * 33) ^ input.charCodeAt(i)) >>> 0; // eslint-disable-line no-bitwise
  return hash.toString(36);
};

export const issueToken = (sub: number, role: Role, type: TokenType, ttlMs?: number): string => {
  const ttl = ttlMs ?? (type === 'access' ? ACCESS_TOKEN_TTL_MS : REFRESH_TOKEN_TTL_MS);
  const payload: TokenPayload = {
    sub, role, type, exp: Date.now() + ttl
  };
  const body = encodePayload(payload);
  return `mock.${body}.${sign(body)}`;
};

/** Stateless verification, so sessions survive a page reload of the mock. */
export const verifyToken = (token: string, type: TokenType): TokenPayload | null => {
  const [, body, signature] = token.split('.');
  if (!body || signature !== sign(body)) return null;
  const payload = decodeToken(token);
  if (!payload || payload.type !== type || payload.exp <= Date.now()) return null;
  return payload;
};
