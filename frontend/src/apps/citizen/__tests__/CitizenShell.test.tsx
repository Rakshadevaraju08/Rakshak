import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../components/ErrorBoundary';
import CitizenRoutes from '../routes';

function renderCitizen(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <CitizenRoutes />
    </MemoryRouter>,
  );
}

describe('Citizen PWA shell & routing', () => {
  it('renders SOS home on /', () => {
    renderCitizen('/');
    expect(screen.getByText('Your Safety, Our Priority')).toBeInTheDocument();
  });

  it('renders Track lookup on /track', () => {
    renderCitizen('/track');
    expect(screen.getByText('Track Report')).toBeInTheDocument();
  });

  it('renders Track detail on /track/:ref', () => {
    renderCitizen('/track/RAK-2026-0001');
    expect(screen.getAllByRole('status', { name: 'Loading' }).length).toBeGreaterThan(0);
  });

  it('renders Help page on /help', () => {
    renderCitizen('/help');
    expect(screen.getByText('Emergency Help & Privacy')).toBeInTheDocument();
  });

  it('renders Not Found on unknown route', () => {
    renderCitizen('/unknown-route');
    expect(screen.getByText('Page Not Found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Return to SOS Home' })).toHaveAttribute('href', '/');
  });

  it('updates ConnectionBadge on offline and online events', () => {
    renderCitizen('/');
    expect(screen.getByRole('status')).toHaveTextContent('Online');
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByRole('status')).toHaveTextContent('Offline');
    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.getByRole('status')).toHaveTextContent('Online');
  });

  it('ErrorBoundary catches a throwing child', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Bomb(): never {
      throw new Error('Boom');
    }
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('link', { name: 'Return to SOS Home' })).toBeInTheDocument();
    spy.mockRestore();
  });
});
