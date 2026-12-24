export const DEFAULT_PILOT_CENTER = {
  latitude: 12.2958,
  longitude: 76.6394,
};

export function wrapLongitude(lng: number): number {
  if (!Number.isFinite(lng)) return 0;
  let wrapped = ((lng + 180) % 360 + 360) % 360 - 180;
  if (wrapped === -180 && lng > 0) wrapped = 180;
  return Number(wrapped.toFixed(6));
}

export function formatCoord(value: number): string {
  return value.toFixed(6);
}
