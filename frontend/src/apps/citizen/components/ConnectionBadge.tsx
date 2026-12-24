import { Wifi, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function ConnectionBadge() {
  const isOnline = useOnlineStatus();

  return (
    <span
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-1.5 rounded-full border border-rk-line bg-rk-surface px-3 py-1 text-xs font-medium text-rk-text"
    >
      {isOnline ? (
        <>
          <Wifi className="h-3.5 w-3.5 text-sev-low" aria-hidden="true" />
          <span>Online</span>
        </>
      ) : (
        <>
          <WifiOff className="h-3.5 w-3.5 text-sev-critical" aria-hidden="true" />
          <span>Offline</span>
        </>
      )}
    </span>
  );
}
