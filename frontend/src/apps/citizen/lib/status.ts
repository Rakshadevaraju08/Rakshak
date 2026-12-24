export const TIMELINE_STEPS = [
  'Submitted',
  'Received',
  'Under Review',
  'Verified',
  'Prioritized',
  'Assigned',
  'In Progress',
  'Resolved',
  'Closed',
] as const;

export const TERMINAL_OUTCOMES = [
  'Duplicate',
  'Rejected',
  'Unable to Verify',
] as const;

export function isTerminalOrClosed(status: string): boolean {
  return (
    status === 'Closed' ||
    TERMINAL_OUTCOMES.includes(status as (typeof TERMINAL_OUTCOMES)[number])
  );
}

export function formatLocalTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}
