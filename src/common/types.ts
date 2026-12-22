/** Narrows untrusted data (e.g. parsed JSON) to T. */
export type TypeGuard<T> = (value: unknown) => value is T;
