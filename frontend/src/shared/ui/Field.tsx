import { useId } from 'react';
import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  ReactNode,
} from 'react';

interface BaseFieldProps {
  label: string;
  error?: string;
  id?: string;
}

export type InputFieldProps = BaseFieldProps & {
  as?: 'input';
} & InputHTMLAttributes<HTMLInputElement>;

export type SelectFieldProps = BaseFieldProps & {
  as: 'select';
  children: ReactNode;
} & SelectHTMLAttributes<HTMLSelectElement>;

export type TextareaFieldProps = BaseFieldProps & {
  as: 'textarea';
} & TextareaHTMLAttributes<HTMLTextAreaElement>;

export type FieldProps = InputFieldProps | SelectFieldProps | TextareaFieldProps;

const CONTROL_BASE =
  'w-full rounded-control border bg-rk-raised px-3 py-2 text-sm text-rk-text placeholder:text-rk-muted min-h-target';

export function Field(props: FieldProps) {
  const autoId = useId();
  const fieldId = props.id ?? autoId;
  const errorId = `${fieldId}-error`;
  const borderClass = props.error ? 'border-sev-critical' : 'border-rk-line';

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-rk-text">
        {props.label}
      </label>

      {props.as === 'select' ? (
        <select
          id={fieldId}
          aria-invalid={Boolean(props.error)}
          aria-describedby={props.error ? errorId : undefined}
          className={`${CONTROL_BASE} ${borderClass} ${props.className ?? ''}`}
          {...(props as SelectHTMLAttributes<HTMLSelectElement>)}
        >
          {props.children}
        </select>
      ) : props.as === 'textarea' ? (
        <textarea
          id={fieldId}
          aria-invalid={Boolean(props.error)}
          aria-describedby={props.error ? errorId : undefined}
          className={`${CONTROL_BASE} ${borderClass} ${props.className ?? ''}`}
          {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={fieldId}
          aria-invalid={Boolean(props.error)}
          aria-describedby={props.error ? errorId : undefined}
          className={`${CONTROL_BASE} ${borderClass} ${props.className ?? ''}`}
          {...(props as InputHTMLAttributes<HTMLInputElement>)}
        />
      )}

      {props.error && (
        <p id={errorId} role="alert" className="text-xs text-sev-critical">
          {props.error}
        </p>
      )}
    </div>
  );
}
