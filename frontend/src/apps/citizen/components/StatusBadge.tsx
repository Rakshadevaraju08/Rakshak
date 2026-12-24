export interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className="inline-flex items-center rounded-full border border-rk-line bg-rk-raised px-2.5 py-0.5 text-xs font-medium text-rk-text">
      {status}
    </span>
  );
}
