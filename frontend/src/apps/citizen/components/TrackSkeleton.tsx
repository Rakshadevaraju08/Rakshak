import { Skeleton } from '../../../shared/ui';

export function TrackSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-panel border border-rk-line bg-rk-surface p-4">
      <Skeleton lines={2} />
      <Skeleton lines={4} />
    </div>
  );
}
