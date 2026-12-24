import { ApiError } from '../shared/api/client';
import type { CreateIncidentRequest, CreateIncidentResponse } from '../apps/citizen/types';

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
