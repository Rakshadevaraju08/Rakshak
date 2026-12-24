import { useSearchParams } from 'react-router-dom';
import { OfflineQueueList } from '../components/OfflineQueueList';
import { PendingBanner } from '../components/PendingBanner';
import { useOfflineQueue } from '../hooks/useOfflineQueue';

export function TrackLookupPage() {
  const [searchParams] = useSearchParams();
  const { reports, retrySync, deleteReport } = useOfflineQueue();
  const showPendingBanner =
    searchParams.get('queued') === '1' || reports.some((r) => r.status === 'pending');

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold text-rk-text">Track Report</h1>
      {showPendingBanner && <PendingBanner />}
      <p className="text-sm text-rk-muted">
        Enter your report reference code or view offline pending reports here.
      </p>
      <OfflineQueueList reports={reports} onRetry={retrySync} onDelete={deleteReport} />
    </section>
  );
}
