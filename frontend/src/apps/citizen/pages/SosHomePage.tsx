import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Field } from '../../../shared/ui';
import { ApiError } from '../../../shared/api/client';
import { createIncident, isMockApiActive } from '../../../services/incidentApi';
import { AlertBanner } from '../components/AlertBanner';
import { CategorySelector } from '../components/CategorySelector';
import { ContactFields } from '../components/ContactFields';
import { DescriptionField } from '../components/DescriptionField';
import { SubmitBar } from '../components/SubmitBar';
import { SubmittingOverlay } from '../components/SubmittingOverlay';
import { validateSos } from '../lib/validateSos';
import type { SosFieldErrors } from '../lib/validateSos';
import type { EmergencyCategory, LocationValue } from '../types';

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sos-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function SosHomePage() {
  const navigate = useNavigate();

  const [category, setCategory] = useState<EmergencyCategory | ''>('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [consent, setConsent] = useState(false);

  const [errors, setErrors] = useState<SosFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const renewKey = () => {
    idempotencyKeyRef.current = generateIdempotencyKey();
  };

  const focusFirstInvalid = (fieldErrors: SosFieldErrors) => {
    const order: Array<{ key: keyof SosFieldErrors; id: string }> = [
      { key: 'category', id: '' },
      { key: 'description', id: 'sos-description' },
      { key: 'latitude', id: 'sos-latitude' },
      { key: 'longitude', id: 'sos-longitude' },
      { key: 'reporterPhone', id: 'sos-reporter-phone' },
      { key: 'consent', id: 'sos-consent' },
    ];
    for (const item of order) {
      if (fieldErrors[item.key]) {
        if (item.key === 'category') {
          const btn = document.querySelector<HTMLButtonElement>('fieldset button');
          btn?.focus();
        } else {
          document.getElementById(item.id)?.focus();
        }
        break;
      }
    }
  };

  const submitReport = async () => {
    if (submittingRef.current || cooldownSeconds > 0) return;

    const fieldErrors = validateSos({
      category,
      description,
      latitude,
      longitude,
      reporterName,
      reporterPhone,
      consent,
    });

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      focusFirstInvalid(fieldErrors);
      return;
    }

    setErrors({});
    setServerError(null);
    setCanRetry(false);
    setSubmitting(true);
    submittingRef.current = true;

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    const location: LocationValue = {
      latitude: Number(latitude),
      longitude: Number(longitude),
    };

    try {
      const result = await createIncident(
        {
          category: category as EmergencyCategory,
          description: description.trim(),
          latitude: location.latitude,
          longitude: location.longitude,
          ...(consent && reporterName.trim() ? { reporter_name: reporterName.trim() } : {}),
          ...(consent && reporterPhone.trim() ? { reporter_phone: reporterPhone.trim() } : {}),
          source: 'web_sos',
          idempotency_key: idempotencyKeyRef.current,
        },
        controller.signal,
      );

      renewKey();
      navigate(`/track/${result.reference_code}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 422) {
          const mapped: SosFieldErrors = {};
          err.details?.forEach((d) => {
            if (d.field === 'description') mapped.description = 'Please check your emergency description.';
            if (d.field === 'latitude') mapped.latitude = 'Please check the latitude coordinate.';
            if (d.field === 'longitude') mapped.longitude = 'Please check the longitude coordinate.';
            if (d.field === 'category') mapped.category = 'Please select a valid category.';
          });
          setErrors(mapped);
          setServerError('Please review the highlighted fields and try again.');
        } else if (err.status === 429) {
          const wait = err.retryAfter ?? 60;
          setCooldownSeconds(wait);
          setServerError(`Too many requests, try again shortly (${wait}s).`);
        } else {
          setServerError('Unable to submit SOS right now. Please try again.');
          setCanRetry(true);
        }
      } else {
        setServerError('Network error or request timed out. Please check your connection and retry.');
        setCanRetry(true);
      }
    } finally {
      window.clearTimeout(timeoutId);
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitReport();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-rk-text">Your Safety, Our Priority</h1>
          <p className="mt-1 text-sm text-rk-muted">
            Report an emergency below. No account required.
          </p>
        </div>
        {isMockApiActive && <Badge variant="demo-data" />}
      </div>

      {serverError && (
        <AlertBanner
          message={
            cooldownSeconds > 0
              ? `Too many requests, try again shortly (${cooldownSeconds}s).`
              : serverError
          }
          onRetry={canRetry ? () => void submitReport() : undefined}
        />
      )}

      <SubmittingOverlay visible={submitting} />

      <CategorySelector
        value={category}
        onChange={(val) => {
          setCategory(val);
          renewKey();
        }}
        error={errors.category}
      />

      <DescriptionField
        value={description}
        onChange={(val) => {
          setDescription(val);
          renewKey();
        }}
        error={errors.description}
      />

      <div className="grid grid-cols-2 gap-2 rounded-panel border border-rk-line bg-rk-surface p-3">
        <Field
          id="sos-latitude"
          label="Latitude (temp)"
          type="number"
          step="any"
          placeholder="12.9716"
          value={latitude}
          onChange={(e) => {
            setLatitude(e.target.value);
            renewKey();
          }}
          error={errors.latitude}
        />
        <Field
          id="sos-longitude"
          label="Longitude (temp)"
          type="number"
          step="any"
          placeholder="77.5946"
          value={longitude}
          onChange={(e) => {
            setLongitude(e.target.value);
            renewKey();
          }}
          error={errors.longitude}
        />
      </div>

      <ContactFields
        reporterName={reporterName}
        reporterPhone={reporterPhone}
        consent={consent}
        onNameChange={(val) => {
          setReporterName(val);
          renewKey();
        }}
        onPhoneChange={(val) => {
          setReporterPhone(val);
          renewKey();
        }}
        onConsentChange={(checked) => {
          setConsent(checked);
          renewKey();
        }}
        phoneError={errors.reporterPhone}
        consentError={errors.consent}
      />

      <SubmitBar submitting={submitting} disabled={cooldownSeconds > 0} />
    </form>
  );
}
