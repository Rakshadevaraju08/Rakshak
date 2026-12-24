import type { EmergencyCategory } from '../types';

export interface SosFormValues {
  category: EmergencyCategory | '';
  description: string;
  latitude: string;
  longitude: string;
  reporterName: string;
  reporterPhone: string;
  consent: boolean;
}

export type SosFieldErrors = Partial<
  Record<
    'category' | 'description' | 'latitude' | 'longitude' | 'reporterPhone' | 'consent',
    string
  >
>;

const PHONE_REGEX = /^(?:\+91)?\d{10}$/;

export function validateSos(values: SosFormValues): SosFieldErrors {
  const errors: SosFieldErrors = {};

  if (!values.category) {
    errors.category = 'Please select an emergency category.';
  }

  const trimmedDesc = values.description.trim();
  if (trimmedDesc.length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  } else if (trimmedDesc.length > 1000) {
    errors.description = 'Description must be 1000 characters or fewer.';
  }

  const lat = Number(values.latitude);
  if (values.latitude.trim() === '' || Number.isNaN(lat) || lat < -90 || lat > 90) {
    errors.latitude = 'Enter a valid latitude between -90 and 90.';
  }

  const lng = Number(values.longitude);
  if (values.longitude.trim() === '' || Number.isNaN(lng) || lng < -180 || lng > 180) {
    errors.longitude = 'Enter a valid longitude between -180 and 180.';
  }

  const trimmedPhone = values.reporterPhone.trim();
  if (trimmedPhone !== '' && !PHONE_REGEX.test(trimmedPhone)) {
    errors.reporterPhone = 'Enter a 10-digit phone number (optional +91).';
  }

  const hasContactInfo = values.reporterName.trim() !== '' || trimmedPhone !== '';
  if (hasContactInfo && !values.consent) {
    errors.consent =
      'Please tick consent to share your contact details, or clear name and phone to report anonymously.';
  }

  return errors;
}
