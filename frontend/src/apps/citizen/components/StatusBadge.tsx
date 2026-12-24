import { CheckCircle2, CircleDot } from 'lucide-react';

export interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const isDone = status === 'Resolved' || status === 'Closed';

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rk-line bg-rk-raised px-2.5 py-0.5 text-xs font-medium text-rk-text">
      {isDone ? (
        <CheckCircle2 className="h-3.5 w-3.5 text-sev-low" aria-hidden="true" />
      ) : (
        <CircleDot className="h-3.5 w-3.5 text-rk-accent" aria-hidden="true" />
      )}
      <span>{status}</span>
    </span>
  );
}
