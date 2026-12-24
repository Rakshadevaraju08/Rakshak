import { apiFetch } from '../shared/api/client';
import type {
  CreateIncidentRequest,
  CreateIncidentResponse,
  IncidentTrackingResponse,
} from '../apps/citizen/types';
import { createIncidentMock, getTrackingMock } from './incidentApi.mock';

export const isMockApiActive =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API === 'true';

export async function createIncident(
  payload: CreateIncidentRequest,
  signal?: AbortSignal,
): Promise<CreateIncidentResponse> {
  if (isMockApiActive) {
    return createIncidentMock(payload);
  }
  return apiFetch<CreateIncidentResponse>('/incidents', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export async function getTracking(
  referenceCode: string,
  signal?: AbortSignal,
): Promise<IncidentTrackingResponse> {
  if (isMockApiActive) {
    return getTrackingMock(referenceCode);
  }
  return apiFetch<IncidentTrackingResponse>(
    `/incidents/track/${encodeURIComponent(referenceCode)}`,
    { signal },
  );
}
