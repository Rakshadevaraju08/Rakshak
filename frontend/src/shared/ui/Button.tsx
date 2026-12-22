import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'sos';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  iconOnly?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-rk-accent text-rk-on-accent hover:bg-rk-accent/90 border-transparent',
  secondary: 'bg-rk-raised text-rk-text border-rk-line hover:bg-rk-surface',
  danger: 'bg-sev-critical text-rk-text border-transparent hover:bg-sev-critical/90',
  sos: 'bg-rk-sos text-rk-text border-transparent hover:bg-rk-sos/90 font-semibold',
};

export function Button({
  variant = 'primary',
  iconOnly = false,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-control border px-4 text-sm font-medium transition-colors min-h-target ${
        iconOnly ? 'min-w-target px-2' : ''
      } disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
