import { Field } from '../../../shared/ui';

export interface DescriptionFieldProps {
  value: string;
  // eslint-disable-next-line no-unused-vars
  onChange: (_value: string) => void;
  error?: string;
}

export function DescriptionField({ value, onChange, error }: DescriptionFieldProps) {
  const trimmedLength = value.trim().length;

  return (
    <div className="flex flex-col gap-1">
      <Field
        as="textarea"
        id="sos-description"
        label="What is happening?"
        placeholder="Describe the emergency, people affected, and immediate hazards..."
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        error={error}
      />
      <div className="flex justify-end text-xs text-rk-muted">
        <span className="font-mono">{trimmedLength}/1000</span>
      </div>
    </div>
  );
}
