import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Crosshair, Loader2, MapPin } from 'lucide-react';
import { Button, Field } from '../../../shared/ui';
import { useGeolocation } from '../hooks/useGeolocation';
import { formatCoord, wrapLongitude } from '../lib/geo';
import type { LocationValue } from '../types';
import { AccuracyBadge } from './AccuracyBadge';

const LocationMap = lazy(() => import('./LocationMap'));

export interface LocationPickerProps {
  value: LocationValue | null;
  // eslint-disable-next-line no-unused-vars
  onChange: (_loc: LocationValue | null) => void;
  latError?: string;
  lngError?: string;
}

export function LocationPicker({
  value,
  onChange,
  latError,
  lngError,
}: LocationPickerProps) {
  const [manualMode, setManualMode] = useState(false);
  const [draftLat, setDraftLat] = useState<number | null>(value?.latitude ?? null);
  const [draftLng, setDraftLng] = useState<number | null>(value?.longitude ?? null);
  const [manualConfirmed, setManualConfirmed] = useState(false);

  const manualConfirmedRef = useRef(false);

  const { status, requestLocation } = useGeolocation((captured) => {
    if (manualConfirmedRef.current) return;
    setDraftLat(captured.latitude);
    setDraftLng(captured.longitude);
    onChange(captured);
  });

  useEffect(() => {
    if (status === 'denied' || status === 'timeout' || status === 'unavailable') {
      setManualMode(true);
    }
  }, [status]);

  const handleMapSelect = (lat: number, lng: number) => {
    setDraftLat(lat);
    setDraftLng(lng);
    setManualConfirmed(false);
    manualConfirmedRef.current = false;
  };

  const handleConfirmManual = () => {
    if (draftLat === null || draftLng === null) return;
    const confirmed: LocationValue = {
      latitude: draftLat,
      longitude: wrapLongitude(draftLng),
    };
    setManualConfirmed(true);
    manualConfirmedRef.current = true;
    onChange(confirmed);
  };

  const handleCoordInput = (nextLatStr: string, nextLngStr: string) => {
    const latNum = Number(nextLatStr);
    const lngNum = Number(nextLngStr);
    const validLat = nextLatStr.trim() !== '' && !Number.isNaN(latNum);
    const validLng = nextLngStr.trim() !== '' && !Number.isNaN(lngNum);
    setDraftLat(validLat ? latNum : null);
    setDraftLng(validLng ? wrapLongitude(lngNum) : null);

    if (validLat && validLng) {
      const wrappedLng = wrapLongitude(lngNum);
      setManualConfirmed(true);
      manualConfirmedRef.current = true;
      onChange({ latitude: latNum, longitude: wrappedLng });
    } else {
      onChange(null);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-panel border border-rk-line bg-rk-surface p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-rk-text">Incident location</span>
        <Button
          variant="secondary"
          onClick={() => setManualMode((prev) => !prev)}
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          <span>{manualMode ? 'Hide map' : 'Pick on map'}</span>
        </Button>
      </div>

      <Button
        variant="primary"
        onClick={requestLocation}
        disabled={status === 'locating'}
        className="w-full"
      >
        {status === 'locating' ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Locating...</span>
          </>
        ) : (
          <>
            <Crosshair className="h-4 w-4" aria-hidden="true" />
            <span>Use My Current Location</span>
          </>
        )}
      </Button>

      <div aria-live="polite" className="text-xs text-rk-muted">
        {status === 'captured' && value && (
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-rk-text">
              {formatCoord(value.latitude)}, {formatCoord(value.longitude)}
            </span>
            {value.accuracy_meters !== undefined && (
              <AccuracyBadge accuracyMeters={value.accuracy_meters} />
            )}
          </div>
        )}
        {status === 'denied' && (
          <p className="rounded-control border border-sev-medium/40 bg-sev-medium/15 p-2 text-sev-medium">
            Location access denied. Please select your location on the map.
          </p>
        )}
        {(status === 'timeout' || status === 'unavailable') && (
          <div className="flex items-center justify-between gap-2 rounded-control border border-rk-line bg-rk-raised p-2">
            <span>
              {status === 'timeout'
                ? 'Location request timed out. Try again or pick on the map.'
                : 'GPS unavailable. Please select your location on the map.'}
            </span>
            <Button variant="secondary" onClick={requestLocation}>
              Retry
            </Button>
          </div>
        )}
      </div>

      {manualMode && (
        <div className="flex flex-col gap-2">
          <Suspense fallback={<div className="p-4 text-xs text-rk-muted">Loading map...</div>}>
            <LocationMap
              latitude={draftLat}
              longitude={draftLng}
              onSelect={handleMapSelect}
            />
          </Suspense>

          {draftLat !== null && draftLng !== null && !manualConfirmed && (
            <Button variant="primary" onClick={handleConfirmManual}>
              Confirm Location ({formatCoord(draftLat)}, {formatCoord(draftLng)})
            </Button>
          )}

          {manualConfirmed && value && (
            <p className="font-mono text-xs text-sev-low">
              Confirmed: {formatCoord(value.latitude)}, {formatCoord(value.longitude)}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Field
          id="sos-latitude"
          label="Latitude"
          type="number"
          step="any"
          placeholder="12.2958"
          value={value ? String(value.latitude) : draftLat !== null ? String(draftLat) : ''}
          onChange={(e) =>
            handleCoordInput(e.target.value, value ? String(value.longitude) : String(draftLng ?? ''))
          }
          error={latError}
        />
        <Field
          id="sos-longitude"
          label="Longitude"
          type="number"
          step="any"
          placeholder="76.6394"
          value={value ? String(value.longitude) : draftLng !== null ? String(draftLng) : ''}
          onChange={(e) =>
            handleCoordInput(value ? String(value.latitude) : String(draftLat ?? ''), e.target.value)
          }
          error={lngError}
        />
      </div>
    </div>
  );
}
