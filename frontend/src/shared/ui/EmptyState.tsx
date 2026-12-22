import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-panel border border-rk-line bg-rk-surface p-6 text-center">
      <h3 className="text-base font-semibold text-rk-text">{title}</h3>
      <p className="mt-1 text-sm text-rk-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
