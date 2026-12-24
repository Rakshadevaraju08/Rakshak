import type { SeverityLevel } from './Badge';

const LEGEND_ITEMS: Array<{ level: SeverityLevel; label: string; dotClass: string }> = [
  { level: 'critical', label: 'Critical', dotClass: 'bg-sev-critical' },
  { level: 'high', label: 'High', dotClass: 'bg-sev-high' },
  { level: 'medium', label: 'Medium', dotClass: 'bg-sev-medium' },
  { level: 'low', label: 'Low', dotClass: 'bg-sev-low' },
  { level: 'info', label: 'Info', dotClass: 'bg-sev-info' },
];

export function MapLegend() {
  return (
    <aside
      aria-label="Severity legend"
      className="rounded-panel border border-rk-line bg-rk-surface p-3 text-xs text-rk-text"
    >
      <div className="mb-2 font-semibold">Severity</div>
      <ul className="flex flex-col gap-1.5">
        {LEGEND_ITEMS.map((item) => (
          <li key={item.level} className="flex items-center gap-2">
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${item.dotClass}`} />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
