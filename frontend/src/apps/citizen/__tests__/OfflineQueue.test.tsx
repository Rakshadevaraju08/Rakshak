import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../shared/api/client';
import * as incidentApi from '../../../services/incidentApi';
import {
  enqueueReport,
  getQueuedReports,
  syncQueue,
} from '../services/offlineQueue';
import { SosHomePage } from '../pages/SosHomePage';
import { TrackLookupPage } from '../pages/TrackLookupPage';

describe('Offline SOS Queue & Sync (M1-05)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  });

  it('queues SOS as pending when offline and never renders Submitted or Delivered', async () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<SosHomePage />} />
          <Route path="/track" element={<TrackLookupPage />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Flood' }));
    fireEvent.change(screen.getByLabelText(/What is happening/i), {
      target: { value: 'Water rising rapidly near bridge.' },
    });
    fireEvent.change(screen.getByLabelText(/Latitude/i), { target: { value: '12.2958' } });
    fireEvent.change(screen.getByLabelText(/Longitude/i), { target: { value: '76.6394' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit SOS' }));

    expect(await screen.findByText('Pending: waiting for connection')).toBeInTheDocument();
    expect(screen.getByText('Offline draft')).toBeInTheDocument();
    expect(screen.queryByText(/Submitted/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Delivered/i)).not.toBeInTheDocument();
  });

  it('syncs pending report with offline_sync and strips contact PII on 201', async () => {
    const spy = vi.spyOn(incidentApi, 'createIncident').mockResolvedValueOnce({
      id: 201,
      reference_code: 'RAK-2026-0099',
      zone_id: null,
      status: 'Submitted',
      created_at: '2026-12-24T10:00:00Z',
    });

    enqueueReport({
      category: 'fire',
      description: 'Building smoke on 2nd floor.',
      latitude: 12.2958,
      longitude: 76.6394,
      reporter_name: 'Asha',
      reporter_phone: '9876543210',
      source: 'web_sos',
      idempotency_key: 'uuid-123',
    });

    await syncQueue();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].source).toBe('offline_sync');
    expect(spy.mock.calls[0][0].idempotency_key).toBe('uuid-123');

    const reports = getQueuedReports();
    expect(reports[0].status).toBe('sent');
    expect(reports[0].reference_code).toBe('RAK-2026-0099');
    expect(reports[0].payload.reporter_name).toBeUndefined();
    expect(reports[0].payload.reporter_phone).toBeUndefined();
  });

  it('handles 422 (failed), 429 (pending + stop), and 500 (pending)', async () => {
    const spy = vi
      .spyOn(incidentApi, 'createIncident')
      .mockRejectedValueOnce(new ApiError(422, { code: 'VALIDATION', message: 'Invalid coords' }))
      .mockRejectedValueOnce(new ApiError(429, { code: 'RATE_LIMIT', message: 'Slow down' }, 30))
      .mockRejectedValueOnce(new ApiError(500, { code: 'SERVER', message: 'Down' }));

    enqueueReport({
      category: 'medical',
      description: 'Needs ambulance.',
      latitude: 12.2,
      longitude: 76.6,
      source: 'web_sos',
      idempotency_key: 'k1',
    });
    await syncQueue();
    expect(getQueuedReports()[0].status).toBe('failed');

    enqueueReport({
      category: 'flood',
      description: 'Road flooded.',
      latitude: 12.2,
      longitude: 76.6,
      source: 'web_sos',
      idempotency_key: 'k2',
    });
    await syncQueue();
    expect(getQueuedReports()[0].status).toBe('pending');

    await syncQueue();
    expect(getQueuedReports()[0].status).toBe('pending');
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it('prevents concurrent syncQueue runs and survives corrupt localStorage', async () => {
    window.localStorage.setItem('rakshak_sos_queue_v1', '{not-valid-json');
    expect(getQueuedReports()).toEqual([]);

    // eslint-disable-next-line no-unused-vars
    let resolveFn!: (_val: { id: number; reference_code: string; zone_id: null; status: string; created_at: string }) => void;
    const spy = vi.spyOn(incidentApi, 'createIncident').mockReturnValueOnce(
      new Promise((res) => {
        resolveFn = res;
      }),
    );

    enqueueReport({
      category: 'other',
      description: 'Tree fallen on power line.',
      latitude: 12.2,
      longitude: 76.6,
      source: 'web_sos',
      idempotency_key: 'k-lock',
    });

    const p1 = syncQueue();
    const p2 = syncQueue();
    expect(spy).toHaveBeenCalledTimes(1);

    resolveFn({
      id: 1,
      reference_code: 'RAK-2026-0001',
      zone_id: null,
      status: 'Submitted',
      created_at: '2026-12-24T10:00:00Z',
    });
    await Promise.all([p1, p2]);
  });
});
