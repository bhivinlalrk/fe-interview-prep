import type { InferType, Schema } from 'yup';

/**
 * Turns a yup schema into a type guard, so the TypeScript type and the runtime
 * check come from one definition and can't drift apart.
 * `strict: true` validates the data exactly as it is: no casting ("1" is not a number).
 */
export const guardFor = <S extends Schema>(schema: S) => (value: unknown): value is InferType<S> => (
  schema.isValidSync(value, { strict: true })
);
