import { isRecord } from 'common/types';
import type { TokenPayload } from 'pages/auth/types';

/**
 * JWT-like token format shared by the mock server and the client:
 * `mock.<base64url(JSON payload)>.<signature>`. The client only decodes it
 * (to show the expiry); only the server checks the signature.
 */

const toBase64Url = (s: string) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (s: string) => atob(s.replace(/-/g, '+').replace(/_/g, '/'));

export const encodePayload = (payload: TokenPayload): string => toBase64Url(JSON.stringify(payload));

const isTokenPayload = (v: unknown): v is TokenPayload => (
  isRecord(v)
  && typeof v.sub === 'number'
  && (v.role === 'admin' || v.role === 'user')
  && (v.type === 'access' || v.type === 'refresh')
  && typeof v.exp === 'number'
);

export const decodeToken = (token: string): TokenPayload | null => {
  const [prefix, body] = token.split('.');
  if (prefix !== 'mock' || !body) return null;
  try {
    const parsed: unknown = JSON.parse(fromBase64Url(body));
    return isTokenPayload(parsed) ? parsed : null;
  } catch {
    return null;
  }
};
