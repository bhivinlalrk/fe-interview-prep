import { useEffect, useState } from 'react';

/** Returns `value` only after it has stopped changing for `delayMs`. */
export const useDebouncedValue = <T>(value: T, delayMs: number): T => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    // Every new keystroke clears the pending timer, so only the last value lands.
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
};
