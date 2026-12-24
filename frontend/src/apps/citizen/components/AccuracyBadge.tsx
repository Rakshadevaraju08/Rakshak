export interface AccuracyBadgeProps {
  accuracyMeters: number;
}

export function AccuracyBadge({ accuracyMeters }: AccuracyBadgeProps) {
  const isLowAccuracy = accuracyMeters > 100;

  return (
    <div className="flex flex-col gap-1">
      <span className="inline-flex w-fit items-center rounded-full border border-rk-line bg-rk-raised px-2.5 py-0.5 font-mono text-xs text-rk-text">
        ± {accuracyMeters} m
      </span>
      {isLowAccuracy && (
        <p className="text-xs text-sev-medium">
          GPS accuracy is low. Consider adjusting your pin on the map.
        </p>
      )}
    </div>
  );
}
