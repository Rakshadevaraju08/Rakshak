import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as incidentApi from '../../../services/incidentApi';
import CitizenRoutes from '../routes';

describe('Citizen End-to-End Flows (M1-07)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  });

  it('online submit -> redirects to /track/:ref and renders timeline', async () => {
    vi.spyOn(incidentApi, 'createIncident').mockResolvedValueOnce({
      id: 1,
      reference_code: 'RAK-2026-0001',
      zone_id: null,
      status: 'Submitted',
      created_at: '2026-12-24T10:00:00Z',
    });
    vi.spyOn(incidentApi, 'getTracking').mockResolvedValueOnce({
      reference_code: 'RAK-2026-0001',
      category: 'flood',
      status: 'Submitted',
      zone_name: null,
      created_at: '2026-12-24T10:00:00Z',
      updates: [{ new_status: 'Submitted', created_at: '2026-12-24T10:00:00Z' }],
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <CitizenRoutes />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Flood' }));
    fireEvent.change(screen.getByLabelText(/What is happening/i), {
      target: { value: 'Water rising near main bridge.' },
    });
    fireEvent.change(screen.getByLabelText(/Latitude/i), { target: { value: '12.2958' } });
    fireEvent.change(screen.getByLabelText(/Longitude/i), { target: { value: '76.6394' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit SOS' }));

    expect(await screen.findByText('RAK-2026-0001')).toBeInTheDocument();
    expect(screen.getByText('Location received')).toBeInTheDocument();
  });

  it('offline submit -> queues pending -> online event syncs to sent', async () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    const spy = vi.spyOn(incidentApi, 'createIncident').mockResolvedValueOnce({
      id: 2,
      reference_code: 'RAK-2026-0002',
      zone_id: 1,
      status: 'Submitted',
      created_at: '2026-12-24T10:05:00Z',
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <CitizenRoutes />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Fire' }));
    fireEvent.change(screen.getByLabelText(/What is happening/i), {
      target: { value: 'Smoke from ground floor shop.' },
    });
    fireEvent.change(screen.getByLabelText(/Latitude/i), { target: { value: '12.2958' } });
    fireEvent.change(screen.getByLabelText(/Longitude/i), { target: { value: '76.6394' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit SOS' }));

    expect(await screen.findByText('Pending: waiting for connection')).toBeInTheDocument();

    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    await act(async () => {
      window.dispatchEvent(new Event('online'));
    });

    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    expect(await screen.findByText('RAK-2026-0002')).toBeInTheDocument();
  });
});
