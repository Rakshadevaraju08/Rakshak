import { Link, useParams } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { Badge, Button, Card } from '../../../shared/ui';
import { isMockApiActive } from '../../../services/incidentApi';
import { AlertBanner } from '../components/AlertBanner';
import { CopyButton } from '../components/CopyButton';
import { StatusBadge } from '../components/StatusBadge';
import { StatusTimeline } from '../components/StatusTimeline';
import { TrackSkeleton } from '../components/TrackSkeleton';
import { useTrackReport } from '../hooks/useTrackReport';
import { formatLocalTime } from '../lib/status';

export function TrackDetailPage() {
  const { ref } = useParams<{ ref: string }>();
  const {
    data,
    loading,
    refreshing,
    notFound,
    rateLimitSeconds,
    error,
    lastUpdated,
    refresh,
  } = useTrackReport(ref);

  if (loading && !data) {
    return <TrackSkeleton />;
  }

  if (notFound) {
    return (
      <section className="flex flex-col items-center gap-4 py-8 text-center">
        <h1 className="text-xl font-semibold text-rk-text">Reference not found</h1>
        <p className="text-sm text-rk-muted">
          No report matched <span className="font-mono">{ref}</span>.
        </p>
        <Link
          to="/track"
          className="inline-flex items-center justify-center rounded-control bg-rk-accent px-4 text-sm font-medium text-rk-on-accent min-h-target"
        >
          Back to Track
        </Link>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-semibold text-rk-text">Report Status</h1>
        <div className="flex items-center gap-2">
          {isMockApiActive && <Badge variant="demo-data" />}
          <Button
            variant="secondary"
            onClick={refresh}
            disabled={refreshing}
            aria-label="Refresh status"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {rateLimitSeconds !== null && (
        <AlertBanner message={`Too many requests. Please wait ${rateLimitSeconds}s before refreshing.`} />
      )}

      {error && <AlertBanner message={error} onRetry={refresh} />}

      {data && (
        <Card>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-semibold text-rk-text">
                  {data.reference_code}
                </span>
                <CopyButton text={data.reference_code} />
              </div>
              <StatusBadge status={data.status} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-rk-muted">
              <span className="capitalize">Category: {data.category}</span>
              <span>{data.zone_name ?? 'Location received'}</span>
            </div>

            <div aria-live="polite" className="border-t border-rk-line pt-3">
              <StatusTimeline currentStatus={data.status} updates={data.updates} />
            </div>

            {lastUpdated && (
              <p className="text-xs text-rk-muted">
                Last updated: <span className="font-mono">{formatLocalTime(lastUpdated.toISOString())}</span>
              </p>
            )}
          </div>
        </Card>
      )}
    </section>
  );
}
