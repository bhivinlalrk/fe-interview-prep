import { useCallback, useEffect, useState } from 'react';
import { fetchUsers } from 'pages/table/api';
import type { UsersState } from 'pages/table/types';

/** Loads the whole dataset once. Sorting, filtering and paging then happen in memory. */
export const useUsers = () => {
  const [state, setState] = useState<UsersState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    fetchUsers(controller.signal)
      .then((users) => setState({ status: 'success', users }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', message: err instanceof Error ? err.message : 'Something went wrong' });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { state, retry };
};
