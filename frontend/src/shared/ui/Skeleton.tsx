export interface SkeletonProps {
  lines?: number;
  className?: string;
}

export function Skeleton({ lines = 3, className = '' }: SkeletonProps) {
  return (
    <div role="status" aria-label="Loading" className={`flex flex-col gap-2 ${className}`}>
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="h-4 w-full animate-pulse rounded-control bg-rk-raised"
        />
      ))}
    </div>
  );
}
