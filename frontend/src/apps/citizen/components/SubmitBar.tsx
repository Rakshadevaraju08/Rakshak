import { Button } from '../../../shared/ui';

export interface SubmitBarProps {
  submitting: boolean;
  disabled?: boolean;
}

export function SubmitBar({ submitting, disabled = false }: SubmitBarProps) {
  return (
    <div className="sticky bottom-16 z-10 flex flex-col gap-2 border-t border-rk-line bg-rk-bg pt-3 pb-2">
      <Button
        type="submit"
        variant="sos"
        disabled={submitting || disabled}
        className="w-full text-base"
      >
        {submitting ? 'Submitting SOS...' : 'Submit SOS'}
      </Button>
      <p className="text-center text-xs text-rk-muted">
        In immediate danger, call <span className="font-mono font-semibold text-rk-text">112</span>
      </p>
    </div>
  );
}
