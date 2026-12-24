import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Field } from '../../../shared/ui';

export function ReferenceLookupForm() {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      setError('Enter a report reference code.');
      return;
    }
    setError(undefined);
    navigate(`/track/${encodeURIComponent(normalized)}`);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <Field
        id="track-ref-input"
        label="Report reference code"
        placeholder="RAK-2026-0001"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        error={error}
      />
      <Button type="submit" variant="primary" className="w-full">
        Track status
      </Button>
    </form>
  );
}
