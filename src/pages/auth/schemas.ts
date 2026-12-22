import * as yup from 'yup';

const role = yup.string().oneOf(['admin', 'user'] as const).required();

export const userSchema = yup.object({
  id: yup.number().required(),
  username: yup.string().required(),
  name: yup.string().required(),
  role
});

export const orderSchema = yup.object({
  id: yup.string().required(),
  item: yup.string().required(),
  total: yup.number().required(),
  status: yup.string().oneOf(['pending', 'shipped', 'delivered'] as const).required()
});

export const orderListSchema = yup.array(orderSchema.required()).required();

export const adminStatsSchema = yup.object({
  totalUsers: yup.number().required(),
  totalOrders: yup.number().required(),
  revenue: yup.number().required()
});

export const loginResponseSchema = yup.object({
  accessToken: yup.string().required(),
  refreshToken: yup.string().required(),
  user: userSchema.required()
});

export const refreshResponseSchema = yup.object({
  accessToken: yup.string().required()
});

export const errorBodySchema = yup.object({
  message: yup.string().required()
});

export const tokenPayloadSchema = yup.object({
  sub: yup.number().required(),
  role,
  type: yup.string().oneOf(['access', 'refresh'] as const).required(),
  /** Expiry as epoch milliseconds. */
  exp: yup.number().required()
});

/** Request bodies, validated by the mock server. */
export const loginRequestSchema = yup.object({
  username: yup.string().required(),
  password: yup.string().required()
});

export const refreshRequestSchema = yup.object({
  refreshToken: yup.string().required()
});

/** What RequireAuth puts in router state: the location the user was heading to. */
export const redirectStateSchema = yup.object({
  from: yup.object({
    pathname: yup.string().required(),
    search: yup.string().defined()
  }).required()
});
