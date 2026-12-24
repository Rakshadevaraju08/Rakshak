import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '../../../shared/ui';
import type { QueuedReport } from '../services/offlineQueue';
import { QueueStatusBadge } from './QueueStatusBadge';

export interface OfflineQueueListProps {
  reports: QueuedReport[];
  onRetry: () => void;
  // eslint-disable-next-line no-unused-vars
  onDelete: (_localId: string) => void;
}

export function OfflineQueueList({ reports, onRetry, onDelete }: OfflineQueueListProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (reports.length === 0) return null;

  const hasPending = reports.some((r) => r.status === 'pending');

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-rk-text">Offline Queue</h2>
        {hasPending && (
          <Button variant="secondary" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </Button>
        )}
      </div>

      <ul className="flex flex-col gap-2">
        {reports.map((item) => (
          <li
            key={item.localId}
            className="flex flex-col gap-2 rounded-panel border border-rk-line bg-rk-surface p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium capitalize text-rk-text">
                {item.status === 'sent' && item.reference_code ? (
                  <Link to={`/track/${item.reference_code}`} className="font-mono text-rk-accent underline">
                    {item.reference_code}
                  </Link>
                ) : (
                  'Offline draft'
                )}
              </span>
              <QueueStatusBadge status={item.status} />
            </div>

            <div className="flex items-center justify-between text-xs text-rk-muted">
              <span className="capitalize">{item.payload.category}</span>
              <time className="font-mono">{new Date(item.createdAt).toLocaleTimeString()}</time>
            </div>

            {item.lastError && (
              <p className="text-xs text-sev-critical">{item.lastError}</p>
            )}

            {item.status !== 'sent' && (
              <div className="flex justify-end gap-2">
                {confirmDeleteId === item.localId ? (
                  <>
                    <Button variant="secondary" onClick={() => setConfirmDeleteId(null)}>
                      Cancel
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => {
                        onDelete(item.localId);
                        setConfirmDeleteId(null);
                      }}
                    >
                      Confirm delete
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="secondary"
                    aria-label="Delete offline report"
                    onClick={() => setConfirmDeleteId(item.localId)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Delete</span>
                  </Button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
