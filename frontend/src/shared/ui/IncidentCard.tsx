import { Badge } from './Badge';
import type { IncidentStatus, SeverityLevel } from './Badge';

export interface IncidentCardProps {
  referenceCode: string;
  category: string;
  summary: string;
  zoneName: string;
  severity: SeverityLevel;
  status: IncidentStatus;
  onSelect?: () => void;
}

export function IncidentCard({
  referenceCode,
  category,
  summary,
  zoneName,
  severity,
  status,
  onSelect,
}: IncidentCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-full rounded-panel border border-rk-line bg-rk-surface p-3 text-left transition-colors hover:bg-rk-raised min-h-target"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-rk-muted">{referenceCode}</span>
        <div className="flex items-center gap-1.5">
          <Badge variant="severity" level={severity} />
          <Badge variant="status" status={status} />
        </div>
      </div>
      <div className="mt-2 text-sm font-semibold text-rk-text">{category}</div>
      <p className="mt-1 text-sm text-rk-muted">{summary}</p>
      <div className="mt-2 text-xs text-rk-muted">{zoneName}</div>
    </button>
  );
}
