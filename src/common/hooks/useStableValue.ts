import { useState } from 'react';

/**
 * Returns the previous object for as long as `key` (a serialisation of its
 * contents) stays the same, so a value rebuilt on every render (e.g. parsed
 * from the URL) can safely be used in `useMemo` / `useEffect` dependencies.
 *
 * Uses React's "store information from previous renders" pattern: setting
 * state during render is allowed for this, unlike writing to a ref.
 */
export const useStableValue = <T>(value: T, key: string): T => {
  const [stored, setStored] = useState({ key, value });
  if (stored.key !== key) {
    setStored({ key, value });
    return value;
  }
  return stored.value;
};
