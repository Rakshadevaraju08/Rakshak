import { Clock } from 'lucide-react';

export function PendingBanner() {
  return (
    <div
      role="status"
      className="flex flex-col gap-1 rounded-panel border border-sev-high/40 bg-sev-high/15 p-3 text-sm text-rk-text"
    >
      <div className="flex items-center gap-2 font-medium text-sev-high">
        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Pending: waiting for connection</span>
      </div>
      <p className="text-xs text-rk-text">
        If you are in immediate danger call <span className="font-mono font-semibold">112</span>; this report has not been sent.
      </p>
    </div>
  );
}
