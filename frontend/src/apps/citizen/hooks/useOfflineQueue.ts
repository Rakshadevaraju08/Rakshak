import { useEffect, useState } from 'react';
import {
  getQueuedReports,
  removeQueuedReport,
  subscribe,
  syncQueue,
} from '../services/offlineQueue';
import type { QueuedReport } from '../services/offlineQueue';

export function useOfflineQueue() {
  const [reports, setReports] = useState<QueuedReport[]>(() => getQueuedReports());

  useEffect(() => {
    setReports(getQueuedReports());
    return subscribe(() => {
      setReports(getQueuedReports());
    });
  }, []);

  return {
    reports,
    retrySync: () => void syncQueue(),
    deleteReport: removeQueuedReport,
  };
}
