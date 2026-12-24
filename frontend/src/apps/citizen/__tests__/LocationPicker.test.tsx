/* eslint-disable no-unused-vars */
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LocationPicker } from '../components/LocationPicker';

vi.mock('../components/LocationMap', () => ({
  default: ({
    onSelect,
  }: {
    onSelect: (_lat: number, _lng: number) => void;
  }) => (
    <div data-testid="map">
      <button
        type="button"
        data-testid="mock-map-click"
        onClick={() => onSelect(12.3, 76.64)}
      >
        Click Map
      </button>
      <button
        type="button"
        data-testid="mock-marker"
        onClick={() => onSelect(12.31, 76.65)}
      >
        Drag Marker
      </button>
    </div>
  ),
}));

describe('LocationPicker (M1-03)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('captures GPS coordinates and accuracy on permission grant', () => {
    const onChange = vi.fn();
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (success: (_pos: GeolocationPosition) => void) => {
          success({
            coords: { latitude: 12.2958, longitude: 76.6394, accuracy: 25 },
          } as GeolocationPosition);
        },
      },
    });

    render(<LocationPicker value={null} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: /Use My Current Location/i }));

    expect(onChange).toHaveBeenCalledWith({
      latitude: 12.2958,
      longitude: 76.6394,
      accuracy_meters: 25,
    });
  });

  it('shows yellow banner and opens manual map on denied permission', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_s: unknown, error: (_err: GeolocationPositionError) => void) => {
          error({ code: 1 } as GeolocationPositionError);
        },
      },
    });

    render(<LocationPicker value={null} onChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Use My Current Location/i }));

    expect(
      screen.getByText('Location access denied. Please select your location on the map.'),
    ).toBeInTheDocument();
    expect(await screen.findByTestId('map', {}, { timeout: 10000 })).toBeInTheDocument();
  });

  it('shows retry and map on timeout', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_s: unknown, error: (_err: GeolocationPositionError) => void) => {
          error({ code: 3 } as GeolocationPositionError);
        },
      },
    });

    render(<LocationPicker value={null} onChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Use My Current Location/i }));

    expect(screen.getByText(/Location request timed out/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(await screen.findByTestId('map', {}, { timeout: 10000 })).toBeInTheDocument();
  });

  it('opens manual map when navigator.geolocation is missing', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: undefined,
    });

    render(<LocationPicker value={null} onChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Use My Current Location/i }));

    expect(screen.getByText(/GPS unavailable/i)).toBeInTheDocument();
    expect(await screen.findByTestId('map', {}, { timeout: 10000 })).toBeInTheDocument();
  });

  it('supports map click, marker dragend, and manual confirm without overwriting by late GPS', async () => {
    const onChange = vi.fn();
    let lateSuccess!: (_pos: GeolocationPosition) => void;
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (success: (_pos: GeolocationPosition) => void) => {
          lateSuccess = success;
        },
      },
    });

    render(<LocationPicker value={null} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: /Use My Current Location/i }));
    fireEvent.click(screen.getByRole('button', { name: /Pick on map/i }));

    fireEvent.click(await screen.findByTestId('mock-map-click'));
    fireEvent.click(screen.getByTestId('mock-marker'));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Location/i }));

    expect(onChange).toHaveBeenLastCalledWith({ latitude: 12.31, longitude: 76.65 });

    lateSuccess({
      coords: { latitude: 10.0, longitude: 70.0, accuracy: 15 },
    } as GeolocationPosition);

    expect(onChange).toHaveBeenLastCalledWith({ latitude: 12.31, longitude: 76.65 });
  });
});
