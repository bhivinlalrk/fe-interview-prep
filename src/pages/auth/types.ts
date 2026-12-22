import type { InferType } from 'yup';
import type {
  adminStatsSchema, loginResponseSchema, orderSchema, refreshResponseSchema, tokenPayloadSchema, userSchema
} from 'pages/auth/schemas';

/** Derived from the schemas that validate the same data at runtime. */
export type User = InferType<typeof userSchema>;
export type Role = User['role'];
export type Order = InferType<typeof orderSchema>;
export type AdminStats = InferType<typeof adminStatsSchema>;
export type LoginResponse = InferType<typeof loginResponseSchema>;
export type RefreshResponse = InferType<typeof refreshResponseSchema>;
export type TokenPayload = InferType<typeof tokenPayloadSchema>;
export type TokenType = TokenPayload['type'];

export type AuthStatus = 'restoring' | 'authenticated' | 'anonymous';
