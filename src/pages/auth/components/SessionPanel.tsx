import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  Button, Card, DataList, Stack, Text
} from '@chakra-ui/react';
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

/** Re-renders as soon as a token changes (refresh, logout, the expire button). */
const useTokens = () => ({
  accessToken: useSyncExternalStore(tokenStore.subscribe, tokenStore.getAccessToken),
  refreshToken: useSyncExternalStore(tokenStore.subscribe, tokenStore.getRefreshToken)
});

interface SessionPanelProps {
  isAdmin: boolean;
}

/** Demo controls to show silent refresh without waiting 30 seconds. */
const SessionPanel = ({ isAdmin }: SessionPanelProps) => {
  const now = useNow(1000); // time is the only thing that needs polling
  const { accessToken, refreshToken } = useTokens();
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
    <Card.Root as="aside" aria-label="Session tools" size="sm">
      <Card.Header>
        <Card.Title asChild><h2>Session</h2></Card.Title>
      </Card.Header>
      <Card.Body gap="4">
        <DataList.Root orientation="horizontal" size="sm">
          <DataList.Item>
            <DataList.ItemLabel>Access token expires in</DataList.ItemLabel>
            <DataList.ItemValue fontWeight="semibold" className="tabular-nums">{secondsLeft(accessToken, now)}</DataList.ItemValue>
          </DataList.Item>
          <DataList.Item>
            <DataList.ItemLabel>Refresh token expires in</DataList.ItemLabel>
            <DataList.ItemValue fontWeight="semibold" className="tabular-nums">{secondsLeft(refreshToken, now)}</DataList.ItemValue>
          </DataList.Item>
        </DataList.Root>
        <Stack gap="2">
          <Button size="sm" variant="outline" onClick={() => tokenStore.setAccessToken('expired')}>Expire access token now</Button>
          <Button size="sm" colorPalette="blue" onClick={fireParallel}>Fire 3 parallel requests</Button>
        </Stack>
        {log && <Text role="status" textStyle="sm" color="fg.muted">{log}</Text>}
      </Card.Body>
    </Card.Root>
  );
};

export default SessionPanel;
