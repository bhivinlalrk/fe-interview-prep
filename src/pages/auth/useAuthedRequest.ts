import { useEffect, useState } from 'react';
import { SessionExpiredError } from 'pages/auth/errors';

type RequestState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };

/**
 * Runs an authenticated request on mount and aborts it on unmount, so leaving
 * the page mid-request cancels the network call. A session expiry is handled
 * globally (redirect to login), not shown here.
 */
export const useAuthedRequest = <T>(request: (signal: AbortSignal) => Promise<T>): RequestState<T> => {
  const [state, setState] = useState<RequestState<T>>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    request(controller.signal)
      .then((data) => { if (!controller.signal.aborted) setState({ status: 'success', data }); })
      .catch((err: unknown) => {
        if (controller.signal.aborted || err instanceof SessionExpiredError) return;
        setState({ status: 'error', message: err instanceof Error ? err.message : 'Request failed' });
      });
    return () => controller.abort();
  }, [request]);

  return state;
};
