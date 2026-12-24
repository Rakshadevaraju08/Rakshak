import { useCallback, useRef, useState } from 'react';
import type { LocationValue } from '../types';
import { wrapLongitude } from '../lib/geo';

export type GeolocationStatus =
  | 'idle'
  | 'locating'
  | 'captured'
  | 'denied'
  | 'timeout'
  | 'unavailable';

export interface UseGeolocationResult {
  status: GeolocationStatus;
  location: LocationValue | null;
  requestLocation: () => void;
}

export function useGeolocation(
  // eslint-disable-next-line no-unused-vars
  onCaptured?: (_loc: LocationValue) => void,
): UseGeolocationResult {
  const [status, setStatus] = useState<GeolocationStatus>('idle');
  const [location, setLocation] = useState<LocationValue | null>(null);
  const locatingRef = useRef(false);

  const requestLocation = useCallback(() => {
    if (locatingRef.current) return;

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('unavailable');
      return;
    }

    locatingRef.current = true;
    setStatus('locating');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        locatingRef.current = false;
        const captured: LocationValue = {
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: wrapLongitude(pos.coords.longitude),
          accuracy_meters: Math.round(pos.coords.accuracy),
        };
        setLocation(captured);
        setStatus('captured');
        onCaptured?.(captured);
      },
      (err) => {
        locatingRef.current = false;
        if (err.code === 1) {
          setStatus('denied');
        } else if (err.code === 3) {
          setStatus('timeout');
        } else {
          setStatus('unavailable');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }, [onCaptured]);

  return { status, location, requestLocation };
}
