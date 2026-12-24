import { useSearchParams } from 'react-router-dom';
import { OfflineQueueList } from '../components/OfflineQueueList';
import { PendingBanner } from '../components/PendingBanner';
import { ReferenceLookupForm } from '../components/ReferenceLookupForm';
import { useOfflineQueue } from '../hooks/useOfflineQueue';

export function TrackLookupPage() {
  const [searchParams] = useSearchParams();
  const { reports, retrySync, deleteReport } = useOfflineQueue();
  const showPendingBanner =
    searchParams.get('queued') === '1' || reports.some((r) => r.status === 'pending');

  return (
    <section className="flex flex-col gap-5">
      <h1 className="text-xl font-semibold text-rk-text">Track Report</h1>
      {showPendingBanner && <PendingBanner />}
      <ReferenceLookupForm />
      <OfflineQueueList reports={reports} onRetry={retrySync} onDelete={deleteReport} />
    </section>
  );
}
