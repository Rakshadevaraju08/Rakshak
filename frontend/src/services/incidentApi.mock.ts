import { ApiError } from '../shared/api/client';
import type {
  CreateIncidentRequest,
  CreateIncidentResponse,
  IncidentTrackingResponse,
} from '../apps/citizen/types';

export async function createIncidentMock(
  payload: CreateIncidentRequest,
): Promise<CreateIncidentResponse> {
  await new Promise((resolve) => setTimeout(resolve, 150));

  if (payload.description.includes('[422]')) {
    throw new ApiError(422, {
      code: 'VALIDATION_ERROR',
      message: 'Invalid SOS details',
      details: [{ field: 'description', issue: 'Simulated 422 validation error' }],
    });
  }

  if (payload.description.includes('[429]')) {
    throw new ApiError(
      429,
      { code: 'RATE_LIMITED', message: 'Too many requests' },
      60,
    );
  }

  if (payload.description.includes('[500]')) {
    throw new ApiError(500, {
      code: 'INTERNAL_ERROR',
      message: 'Simulated server error',
    });
  }

  return {
    id: 101,
    reference_code: 'RAK-2026-0001',
    zone_id: 1,
    status: 'Submitted',
    created_at: new Date().toISOString(),
  };
}

export async function getTrackingMock(
  referenceCode: string,
): Promise<IncidentTrackingResponse> {
  await new Promise((resolve) => setTimeout(resolve, 150));

  if (referenceCode.toUpperCase() !== 'RAK-2026-0001') {
    throw new ApiError(404, {
      code: 'NOT_FOUND',
      message: 'Reference not found',
    });
  }

  return {
    reference_code: 'RAK-2026-0001',
    category: 'flood',
    status: 'Assigned',
    zone_name: 'DEMO/SIMULATED Zone 1',
    created_at: '2026-12-21T09:30:00Z',
    updates: [
      {
        new_status: 'Submitted',
        note: 'DEMO/SIMULATED: SOS received',
        created_at: '2026-12-21T09:30:00Z',
      },
      {
        new_status: 'Assigned',
        note: 'DEMO/SIMULATED: Rescue team assigned',
        created_at: '2026-12-21T09:35:00Z',
      },
    ],
  };
}
