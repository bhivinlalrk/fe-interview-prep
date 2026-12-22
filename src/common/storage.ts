import type { TypeGuard } from 'common/types';

/**
 * Reads JSON from localStorage and only returns it if it passes the guard.
 * Corrupt JSON, a schema change or a blocked storage all fall back to `undefined`.
 */
export const readStorage = <T>(key: string, isValid: TypeGuard<T>): T | undefined => {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return undefined;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
};

export const writeStorage = (key: string, value: unknown): void => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or storage disabled (private mode): keep working in memory.
  }
};

export const removeStorage = (key: string): void => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore: nothing to clean up if storage is unavailable.
  }
};
