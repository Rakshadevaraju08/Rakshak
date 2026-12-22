export type ConnectionState = 'online' | 'reconnecting' | 'offline';

export interface ConnectionChipProps {
  state: ConnectionState;
  label?: string;
}

const LABELS: Record<ConnectionState, string> = {
  online: 'Realtime connected',
  reconnecting: 'Reconnecting',
  offline: 'Offline',
};

const DOT_CLASSES: Record<ConnectionState, string> = {
  online: 'bg-sev-low',
  reconnecting: 'bg-sev-medium',
  offline: 'bg-sev-critical',
};

export function ConnectionChip({ state, label }: ConnectionChipProps) {
  return (
    <span
      role="status"
      className="inline-flex items-center gap-2 rounded-full border border-rk-line bg-rk-surface px-3 py-1 text-xs font-medium text-rk-text"
    >
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${DOT_CLASSES[state]}`} />
      <span>{label ?? LABELS[state]}</span>
    </span>
  );
}
