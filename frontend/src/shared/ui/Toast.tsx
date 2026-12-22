import { Button } from './Button';

export interface ToastProps {
  message: string;
  onDismiss?: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-between gap-3 rounded-panel border border-rk-line bg-rk-raised px-4 py-2 text-sm text-rk-text shadow-overlay"
    >
      <span>{message}</span>
      {onDismiss && (
        <Button variant="secondary" iconOnly aria-label="Dismiss notification" onClick={onDismiss}>
          ✕
        </Button>
      )}
    </div>
  );
}
