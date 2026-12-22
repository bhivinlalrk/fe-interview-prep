/** Narrows untrusted data (e.g. parsed JSON) to T. */
export type TypeGuard<T> = (value: unknown) => value is T;

export const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null && !Array.isArray(value)
);
