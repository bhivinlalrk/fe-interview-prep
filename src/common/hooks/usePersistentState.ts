import {
  useEffect, useState, type Dispatch, type SetStateAction
} from 'react';
import type { TypeGuard } from 'common/types';
import { readStorage, writeStorage } from 'common/storage';

/**
 * `useState` that is saved to localStorage under `key` and restored on mount.
 * Stored data is untrusted, so it is validated with `isValid` before use.
 */
export const usePersistentState = <T>(
  key: string,
  initialValue: T | (() => T),
  isValid: TypeGuard<T>
): [T, Dispatch<SetStateAction<T>>] => {
  // Lazy initialiser: storage is read once, on the first render only.
  const [value, setValue] = useState<T>(() => {
    const stored = readStorage(key, isValid);
    if (stored !== undefined) return stored;
    return initialValue instanceof Function ? initialValue() : initialValue;
  });

  useEffect(() => {
    writeStorage(key, value);
  }, [key, value]);

  return [value, setValue];
};
