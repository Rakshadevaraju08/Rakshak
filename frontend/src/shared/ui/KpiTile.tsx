import type { SeverityLevel } from './Badge';

export interface KpiTileProps {
  label: string;
  value: string | number;
  severity?: SeverityLevel;
}

const VALUE_COLOR: Record<SeverityLevel, string> = {
  critical: 'text-sev-critical',
  high: 'text-sev-high',
  medium: 'text-sev-medium',
  low: 'text-sev-low',
  info: 'text-sev-info',
};

export function KpiTile({ label, value, severity }: KpiTileProps) {
  return (
    <div className="rounded-panel border border-rk-line bg-rk-surface px-4 py-3">
      <div className="text-xs text-rk-muted">{label}</div>
      <div
        className={`mt-1 font-mono text-xl font-semibold ${
          severity ? VALUE_COLOR[severity] : 'text-rk-text'
        }`}
      >
        {value}
      </div>
    </div>
  );
}
