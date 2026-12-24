import { AlertTriangle } from 'lucide-react';
import { Button } from '../../../shared/ui';

export interface AlertBannerProps {
  message: string;
  onRetry?: () => void;
}

export function AlertBanner({ message, onRetry }: AlertBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-panel border border-sev-critical/50 bg-sev-critical/15 p-3 text-sm text-rk-text"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-sev-critical" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <div className="flex justify-end">
          <Button variant="secondary" onClick={onRetry}>
            Retry
          </Button>
        </div>
      )}
    </div>
  );
}
