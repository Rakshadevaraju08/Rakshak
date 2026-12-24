import { Check } from 'lucide-react';
import { TIMELINE_STEPS, TERMINAL_OUTCOMES, formatLocalTime } from '../lib/status';
import type { IncidentUpdateItem } from '../types';

export interface StatusTimelineProps {
  currentStatus: string;
  updates: IncidentUpdateItem[];
}

export function StatusTimeline({ currentStatus, updates }: StatusTimelineProps) {
  const updateMap = new Map<string, IncidentUpdateItem>();
  updates.forEach((u) => {
    updateMap.set(u.new_status, u);
  });

  const isTerminal = TERMINAL_OUTCOMES.includes(
    currentStatus as (typeof TERMINAL_OUTCOMES)[number],
  );
  const terminalUpdate = isTerminal ? updateMap.get(currentStatus) : undefined;

  return (
    <div className="flex flex-col gap-4">
      {isTerminal && (
        <div
          role="status"
          className="rounded-panel border border-sev-medium/40 bg-sev-medium/15 p-3 text-sm text-rk-text"
        >
          <div className="font-semibold text-sev-medium">{currentStatus}</div>
          {terminalUpdate?.note && (
            <p className="mt-1 text-xs text-rk-text">{terminalUpdate.note}</p>
          )}
          {terminalUpdate?.created_at && (
            <time className="mt-1 block font-mono text-xs text-rk-muted">
              {formatLocalTime(terminalUpdate.created_at)}
            </time>
          )}
        </div>
      )}

      <ol className="flex flex-col gap-3 border-l border-rk-line pl-4">
        {TIMELINE_STEPS.map((step) => {
          const update = updateMap.get(step);
          const isCurrent = currentStatus === step;
          const isDone = Boolean(update);

          return (
            <li
              key={step}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex flex-col gap-0.5"
            >
              <span
                aria-hidden="true"
                className={`absolute -left-[21px] top-1 flex h-3 w-3 items-center justify-center rounded-full border ${
                  isCurrent
                    ? 'border-rk-accent bg-rk-accent text-rk-on-accent'
                    : isDone
                      ? 'border-sev-low bg-sev-low text-rk-on-accent'
                      : 'border-rk-line bg-rk-bg'
                }`}
              >
                {isDone && <Check className="h-2 w-2" />}
              </span>

              <span
                className={`text-sm font-medium ${
                  isCurrent ? 'text-rk-accent' : isDone ? 'text-rk-text' : 'text-rk-muted'
                }`}
              >
                {step}
              </span>

              {update && (
                <>
                  <time className="font-mono text-xs text-rk-muted">
                    {formatLocalTime(update.created_at)}
                  </time>
                  {update.note && (
                    <p className="text-xs text-rk-muted">{update.note}</p>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
