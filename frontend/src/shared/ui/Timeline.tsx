export interface TimelineEntry {
  id: string;
  title: string;
  timestamp: string;
  note?: string;
}

export interface TimelineProps {
  entries: TimelineEntry[];
}

export function Timeline({ entries }: TimelineProps) {
  return (
    <ol className="flex flex-col gap-3 border-l border-rk-line pl-4">
      {entries.map((entry) => (
        <li key={entry.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-5 top-1.5 h-2 w-2 rounded-full bg-rk-accent"
          />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-medium text-rk-text">{entry.title}</span>
            <time className="font-mono text-xs text-rk-muted">{entry.timestamp}</time>
          </div>
          {entry.note && <p className="mt-0.5 text-xs text-rk-muted">{entry.note}</p>}
        </li>
      ))}
    </ol>
  );
}
