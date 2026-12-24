import { Field } from '../../../shared/ui';

export interface ContactFieldsProps {
  reporterName: string;
  reporterPhone: string;
  consent: boolean;
  // eslint-disable-next-line no-unused-vars
  onNameChange: (_value: string) => void;
  // eslint-disable-next-line no-unused-vars
  onPhoneChange: (_value: string) => void;
  // eslint-disable-next-line no-unused-vars
  onConsentChange: (_checked: boolean) => void;
  phoneError?: string;
  consentError?: string;
}

export function ContactFields({
  reporterName,
  reporterPhone,
  consent,
  onNameChange,
  onPhoneChange,
  onConsentChange,
  phoneError,
  consentError,
}: ContactFieldsProps) {
  const consentErrorId = 'sos-consent-error';

  return (
    <div className="flex flex-col gap-3 rounded-panel border border-rk-line bg-rk-surface p-3">
      <div className="text-sm font-medium text-rk-text">
        Optional contact details
      </div>
      <Field
        id="sos-reporter-name"
        label="Your name (optional)"
        placeholder="Leave blank to report anonymously"
        value={reporterName}
        onChange={(e) => onNameChange(e.target.value)}
      />
      <Field
        id="sos-reporter-phone"
        label="Phone number (optional)"
        type="tel"
        placeholder="+919876543210"
        value={reporterPhone}
        onChange={(e) => onPhoneChange(e.target.value)}
        error={phoneError}
      />
      <div className="flex flex-col gap-1">
        <label className="flex items-start gap-2.5 text-sm text-rk-text min-h-target cursor-pointer">
          <input
            id="sos-consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => onConsentChange(e.target.checked)}
            aria-invalid={Boolean(consentError)}
            aria-describedby={consentError ? consentErrorId : undefined}
            className="mt-1 h-4 w-4 shrink-0 accent-rk-accent"
          />
          <span>
            I consent to share my name and phone number with emergency responders.
          </span>
        </label>
        {consentError && (
          <p id={consentErrorId} role="alert" className="text-xs text-sev-critical">
            {consentError}
          </p>
        )}
      </div>
    </div>
  );
}
