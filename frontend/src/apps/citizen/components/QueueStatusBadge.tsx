import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { QueuedReportStatus } from '../services/offlineQueue';

export interface QueueStatusBadgeProps {
  status: QueuedReportStatus;
}

export function QueueStatusBadge({ status }: QueueStatusBadgeProps) {
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sev-high/40 bg-sev-high/15 px-2.5 py-0.5 text-xs font-medium text-sev-high">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Pending</span>
      </span>
    );
  }

  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sev-critical/40 bg-sev-critical/15 px-2.5 py-0.5 text-xs font-medium text-sev-critical">
        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Failed</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-sev-low/40 bg-sev-low/15 px-2.5 py-0.5 text-xs font-medium text-sev-low">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Sent</span>
    </span>
  );
}
