import { Loader2 } from 'lucide-react';

export interface SubmittingOverlayProps {
  visible: boolean;
}

export function SubmittingOverlay({ visible }: SubmittingOverlayProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 rounded-panel border border-rk-line bg-rk-surface px-4 py-3 text-sm text-rk-text"
    >
      <Loader2 className="h-4 w-4 animate-spin text-rk-accent" aria-hidden="true" />
      <span>Submitting SOS...</span>
    </div>
  );
}
