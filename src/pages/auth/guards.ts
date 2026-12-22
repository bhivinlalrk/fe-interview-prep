import { guardFor } from 'common/schema';
import {
  adminStatsSchema, errorBodySchema, loginRequestSchema, loginResponseSchema, orderListSchema,
  redirectStateSchema, refreshRequestSchema, refreshResponseSchema, tokenPayloadSchema, userSchema
} from 'pages/auth/schemas';

export const isUser = guardFor(userSchema);
export const isOrderList = guardFor(orderListSchema);
export const isAdminStats = guardFor(adminStatsSchema);
export const isLoginResponse = guardFor(loginResponseSchema);
export const isRefreshResponse = guardFor(refreshResponseSchema);
export const isErrorBody = guardFor(errorBodySchema);
export const isTokenPayload = guardFor(tokenPayloadSchema);
export const isLoginRequest = guardFor(loginRequestSchema);
export const isRefreshRequest = guardFor(refreshRequestSchema);
export const isRedirectState = guardFor(redirectStateSchema);
