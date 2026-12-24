import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import { DEFAULT_PILOT_CENTER, wrapLongitude } from '../lib/geo';

// Fix Vite marker icon paths
L.Icon.Default.mergeOptions({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
});

export interface LocationMapProps {
  latitude: number | null;
  longitude: number | null;
  // eslint-disable-next-line no-unused-vars
  onSelect: (_lat: number, _lng: number) => void;
}

function MapClickHandler({
  onSelect,
}: {
  // eslint-disable-next-line no-unused-vars
  onSelect: (_lat: number, _lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onSelect(Number(e.latlng.lat.toFixed(6)), wrapLongitude(e.latlng.lng));
    },
  });
  return null;
}

export default function LocationMap({ latitude, longitude, onSelect }: LocationMapProps) {
  const centerLat = latitude ?? DEFAULT_PILOT_CENTER.latitude;
  const centerLng = longitude ?? DEFAULT_PILOT_CENTER.longitude;

  return (
    <div className="overflow-hidden rounded-panel border border-rk-line">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={14}
        scrollWheelZoom={false}
        className="h-56 w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onSelect={onSelect} />
        {latitude !== null && longitude !== null && (
          <Marker
            position={[latitude, longitude]}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const pos = e.target.getLatLng();
                onSelect(Number(pos.lat.toFixed(6)), wrapLongitude(pos.lng));
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
