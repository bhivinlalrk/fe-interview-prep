import { useEffect, useState } from 'react';
import { SessionExpiredError } from 'pages/auth/errors';

type RequestState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };

/** Runs an authenticated request on mount. A session expiry is handled globally, not shown here. */
export const useAuthedRequest = <T>(request: () => Promise<T>): RequestState<T> => {
  const [state, setState] = useState<RequestState<T>>({ status: 'loading' });

  useEffect(() => {
    let active = true; // the user may navigate away before the response arrives
    request()
      .then((data) => { if (active) setState({ status: 'success', data }); })
      .catch((err: unknown) => {
        if (!active || err instanceof SessionExpiredError) return;
        setState({ status: 'error', message: err instanceof Error ? err.message : 'Request failed' });
      });
    return () => { active = false; };
  }, [request]);

  return state;
};
