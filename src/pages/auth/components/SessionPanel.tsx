import { useEffect, useState } from 'react';
import { authDiagnostics } from 'pages/auth/apiClient';
import { fetchAdminStats, fetchMe, fetchOrders } from 'pages/auth/authApi';
import { decodeToken } from 'pages/auth/token';
import { tokenStore } from 'pages/auth/tokenStore';

const useNow = (intervalMs: number) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
};

const secondsLeft = (token: string | null, now: number): string => {
  const payload = token ? decodeToken(token) : null;
  if (!payload) return 'none';
  return `${Math.max(0, Math.round((payload.exp - now) / 1000))}s`;
};

interface SessionPanelProps {
  isAdmin: boolean;
}

/** Demo controls to show silent refresh without waiting 30 seconds. */
const SessionPanel = ({ isAdmin }: SessionPanelProps) => {
  const now = useNow(1000);
  const [log, setLog] = useState<string | null>(null);

  const fireParallel = async () => {
    const before = authDiagnostics.refreshCalls;
    setLog('Sending 3 requests in parallel…');
    try {
      await Promise.all([fetchMe(), fetchOrders(), isAdmin ? fetchAdminStats() : fetchOrders()]);
      setLog(`3 requests succeeded, refresh calls made: ${authDiagnostics.refreshCalls - before}`);
    } catch (err) {
      setLog(err instanceof Error ? err.message : 'Request failed');
    }
  };

  return (
    <aside className="auth-panel" aria-label="Session tools">
      <h2>Session</h2>
      <dl>
        <div>
          <dt>Access token expires in</dt>
          <dd>{secondsLeft(tokenStore.getAccessToken(), now)}</dd>
        </div>
        <div>
          <dt>Refresh token expires in</dt>
          <dd>{secondsLeft(tokenStore.getRefreshToken(), now)}</dd>
        </div>
      </dl>
      <div className="auth-panel__actions">
        <button type="button" onClick={() => tokenStore.setAccessToken('expired')}>Expire access token now</button>
        <button type="button" onClick={fireParallel}>Fire 3 parallel requests</button>
      </div>
      {log && <p role="status">{log}</p>}
    </aside>
  );
};

export default SessionPanel;
