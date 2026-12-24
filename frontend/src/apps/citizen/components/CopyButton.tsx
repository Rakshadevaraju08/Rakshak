import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '../../../shared/ui';

export interface CopyButtonProps {
  text: string;
}

export function CopyButton({ text }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Clipboard unavailable; ignore silently
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="secondary"
        iconOnly
        aria-label={`Copy reference code ${text}`}
        onClick={() => void handleCopy()}
      >
        {copied ? (
          <Check className="h-4 w-4 text-sev-low" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
      </Button>
      <span aria-live="polite" className="text-xs text-sev-low">
        {copied ? 'Copied' : ''}
      </span>
    </div>
  );
}
