import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../shared/api/client';
import * as incidentApi from '../../../services/incidentApi';
import { enqueueReport } from '../services/offlineQueue';
import { TrackDetailPage } from '../pages/TrackDetailPage';
import { TrackLookupPage } from '../pages/TrackLookupPage';

describe('Citizen Report Tracking (M1-06)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders 200 timeline, copy button, and handles refresh', async () => {
    const spy = vi.spyOn(incidentApi, 'getTracking').mockResolvedValue({
      reference_code: 'RAK-2026-0001',
      category: 'flood',
      status: 'Assigned',
      zone_name: 'Zone 1',
      created_at: '2026-12-21T09:30:00Z',
      updates: [
        { new_status: 'Submitted', note: 'SOS received', created_at: '2026-12-21T09:30:00Z' },
        { new_status: 'Assigned', note: 'Team dispatched', created_at: '2026-12-21T09:35:00Z' },
      ],
    });

    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });

    render(
      <MemoryRouter initialEntries={['/track/RAK-2026-0001']}>
        <Routes>
          <Route path="/track/:ref" element={<TrackDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('RAK-2026-0001')).toBeInTheDocument();
    expect(screen.getByText('Zone 1')).toBeInTheDocument();
    const currentStep = document.querySelector('li[aria-current="step"]');
    expect(currentStep).toHaveTextContent('Assigned');

    fireEvent.click(screen.getByRole('button', { name: /Copy reference code/i }));
    expect(await screen.findByText('Copied')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Refresh status/i }));
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('renders 404 Reference not found state', async () => {
    vi.spyOn(incidentApi, 'getTracking').mockRejectedValueOnce(
      new ApiError(404, { code: 'NOT_FOUND', message: 'Not found' }),
    );

    render(
      <MemoryRouter initialEntries={['/track/RAK-UNKNOWN']}>
        <Routes>
          <Route path="/track/:ref" element={<TrackDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Reference not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Track' })).toHaveAttribute('href', '/track');
  });

  it('renders null zone_name as Location received and terminal Duplicate outcome', async () => {
    vi.spyOn(incidentApi, 'getTracking').mockResolvedValueOnce({
      reference_code: 'RAK-2026-0002',
      category: 'fire',
      status: 'Duplicate',
      zone_name: null,
      created_at: '2026-12-21T09:30:00Z',
      updates: [
        { new_status: 'Duplicate', note: 'Merged into RAK-2026-0001', created_at: '2026-12-21T09:32:00Z' },
      ],
    });

    render(
      <MemoryRouter initialEntries={['/track/RAK-2026-0002']}>
        <Routes>
          <Route path="/track/:ref" element={<TrackDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Location received')).toBeInTheDocument();
    expect(screen.getByText('Merged into RAK-2026-0001')).toBeInTheDocument();
  });

  it('trims & uppercases lookup input and keeps offline queue visible on /track', async () => {
    enqueueReport({
      category: 'flood',
      description: 'Water rising.',
      latitude: 12.2,
      longitude: 76.6,
      source: 'web_sos',
      idempotency_key: 'k-track',
    });

    render(
      <MemoryRouter initialEntries={['/track']}>
        <Routes>
          <Route path="/track" element={<TrackLookupPage />} />
          <Route path="/track/:ref" element={<div>Detail RAK-2026-0001</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Offline draft')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Report reference code'), {
      target: { value: '  rak-2026-0001  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Track status' }));

    expect(await screen.findByText('Detail RAK-2026-0001')).toBeInTheDocument();
  });
});
