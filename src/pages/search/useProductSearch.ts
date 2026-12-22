import { useCallback, useEffect, useState } from 'react';
import { useDebouncedValue } from 'common/hooks/useDebouncedValue';
import { searchProducts } from 'pages/search/api';
import { DEBOUNCE_MS } from 'pages/search/constants';
import type { SearchState } from 'pages/search/types';

/**
 * Debounced product search. Each new query aborts the previous request, and the
 * `cancelled` flag drops any response that still arrives late, so the state
 * always matches the latest query. Unmounting also aborts the in-flight request.
 */
export const useProductSearch = (input: string) => {
  const query = useDebouncedValue(input.trim(), DEBOUNCE_MS);
  const [state, setState] = useState<SearchState>({ status: 'idle' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!query) {
      setState({ status: 'idle' });
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setState({ status: 'loading', query });

    searchProducts(query, controller.signal)
      .then((results) => {
        if (!cancelled) setState({ status: 'success', query, results });
      })
      .catch((err: unknown) => {
        if (cancelled) return; // aborted or outdated: not an error the user should see
        setState({ status: 'error', query, message: err instanceof Error ? err.message : 'Something went wrong' });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [query, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { state, retry };
};
