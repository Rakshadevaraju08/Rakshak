import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../shared/api/client';
import * as incidentApi from '../../../services/incidentApi';
import type { CreateIncidentResponse } from '../types';
import { SosHomePage } from '../pages/SosHomePage';

function renderSos() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<SosHomePage />} />
        <Route path="/track/:ref" element={<div>Tracking RAK-2026-0001</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

function fillValidSos() {
  fireEvent.click(screen.getByRole('button', { name: 'Flood' }));
  fireEvent.change(screen.getByLabelText(/What is happening/i), {
    target: { value: 'Water rising fast near the main bridge.' },
  });
  fireEvent.change(screen.getByLabelText(/Latitude/i), { target: { value: '12.9716' } });
  fireEvent.change(screen.getByLabelText(/Longitude/i), { target: { value: '77.5946' } });
}

describe('SosHomePage (M1-02)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('selects category and updates aria-pressed', () => {
    renderSos();
    const floodBtn = screen.getByRole('button', { name: 'Flood' });
    expect(floodBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(floodBtn);
    expect(floodBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows inline validation errors when submitting empty form', () => {
    renderSos();
    fireEvent.click(screen.getByRole('button', { name: 'Submit SOS' }));
    expect(screen.getByText('Please select an emergency category.')).toBeInTheDocument();
    expect(screen.getByText('Description must be at least 10 characters.')).toBeInTheDocument();
  });

  it('enforces consent rule when name or phone is provided without consent', () => {
    renderSos();
    fillValidSos();
    fireEvent.change(screen.getByLabelText(/Your name/i), { target: { value: 'Asha' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit SOS' }));
    expect(
      screen.getByText(/Please tick consent to share your contact details/i),
    ).toBeInTheDocument();
  });

  it('redirects to /track/:ref on 201 success', async () => {
    const spy = vi.spyOn(incidentApi, 'createIncident').mockResolvedValueOnce({
      id: 101,
      reference_code: 'RAK-2026-0001',
      zone_id: null,
      status: 'Submitted',
      created_at: '2026-12-24T10:00:00Z',
    });

    renderSos();
    fillValidSos();
    fireEvent.click(screen.getByRole('button', { name: 'Submit SOS' }));

    expect(await screen.findByText('Tracking RAK-2026-0001')).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('handles 422 validation error from server', async () => {
    vi.spyOn(incidentApi, 'createIncident').mockRejectedValueOnce(
      new ApiError(422, {
        code: 'VALIDATION_ERROR',
        message: 'Invalid',
        details: [{ field: 'description', issue: 'Too vague' }],
      }),
    );

    renderSos();
    fillValidSos();
    fireEvent.click(screen.getByRole('button', { name: 'Submit SOS' }));

    expect(
      await screen.findByText('Please check your emergency description.'),
    ).toBeInTheDocument();
  });

  it('handles 429 rate limit with countdown', async () => {
    vi.spyOn(incidentApi, 'createIncident').mockRejectedValueOnce(
      new ApiError(429, { code: 'RATE_LIMITED', message: 'Slow down' }, 45),
    );

    renderSos();
    fillValidSos();
    fireEvent.click(screen.getByRole('button', { name: 'Submit SOS' }));

    expect(
      await screen.findByText(/Too many requests, try again shortly \(45s\)/i),
    ).toBeInTheDocument();
  });

  it('reuses the same idempotency_key on retry after network failure', async () => {
    const spy = vi
      .spyOn(incidentApi, 'createIncident')
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce({
        id: 102,
        reference_code: 'RAK-2026-0001',
        zone_id: null,
        status: 'Submitted',
        created_at: '2026-12-24T10:00:00Z',
      });

    renderSos();
    fillValidSos();
    fireEvent.click(screen.getByRole('button', { name: 'Submit SOS' }));

    const retryBtn = await screen.findByRole('button', { name: 'Retry' });
    fireEvent.click(retryBtn);

    await waitFor(() => expect(spy).toHaveBeenCalledTimes(2));
    expect(spy.mock.calls[0][0].idempotency_key).toBe(spy.mock.calls[1][0].idempotency_key);
  });

  it('prevents double submit while request is in flight', async () => {
    // eslint-disable-next-line no-unused-vars
    let resolveFn!: (_val: CreateIncidentResponse) => void;
    const pending = new Promise<CreateIncidentResponse>((res) => {
      resolveFn = res;
    });
    const spy = vi.spyOn(incidentApi, 'createIncident').mockReturnValueOnce(pending);

    renderSos();
    fillValidSos();
    const submitBtn = screen.getByRole('button', { name: 'Submit SOS' });
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn);

    expect(spy).toHaveBeenCalledTimes(1);
    resolveFn({
      id: 103,
      reference_code: 'RAK-2026-0001',
      zone_id: null,
      status: 'Submitted',
      created_at: '2026-12-24T10:00:00Z',
    });
    expect(await screen.findByText('Tracking RAK-2026-0001')).toBeInTheDocument();
  });
});
