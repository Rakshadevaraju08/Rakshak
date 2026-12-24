import { ApiError } from '../../../shared/api/client';
import { createIncident } from '../../../services/incidentApi';
import type { CreateIncidentRequest } from '../types';

export type QueuedReportStatus = 'pending' | 'sent' | 'failed';

export interface QueuedReport {
  localId: string;
  idempotency_key: string;
  payload: CreateIncidentRequest;
  status: QueuedReportStatus;
  createdAt: string;
  attempts: number;
  lastError?: string;
  reference_code?: string;
}

const STORAGE_KEY = 'rakshak_sos_queue_v1';
const LOCK_KEY = 'rakshak_sos_sync_lock_v1';
const LOCK_TTL_MS = 30000;

type Listener = () => void;
const listeners = new Set<Listener>();
let inMemorySyncing = false;

function notify(): void {
  listeners.forEach((fn) => fn());
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getQueuedReports(): QueuedReport[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is QueuedReport =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as QueuedReport).localId === 'string' &&
        typeof (item as QueuedReport).idempotency_key === 'string' &&
        typeof (item as QueuedReport).status === 'string',
    );
  } catch {
    return [];
  }
}

function saveQueue(items: QueuedReport[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    notify();
    return true;
  } catch {
    return false;
  }
}

export function enqueueReport(
  payload: CreateIncidentRequest,
): QueuedReport | null {
  const item: QueuedReport = {
    localId: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    idempotency_key: payload.idempotency_key,
    payload: { ...payload, source: 'offline_sync' },
    status: 'pending',
    createdAt: new Date().toISOString(),
    attempts: 0,
  };
  const current = getQueuedReports();
  const ok = saveQueue([item, ...current]);
  return ok ? item : null;
}

export function updateReportStatus(
  localId: string,
  patch: Partial<Pick<QueuedReport, 'status' | 'attempts' | 'lastError' | 'reference_code' | 'payload'>>,
): void {
  const current = getQueuedReports();
  const next = current.map((item) =>
    item.localId === localId ? { ...item, ...patch } : item,
  );
  saveQueue(next);
}

export function removeQueuedReport(localId: string): void {
  const current = getQueuedReports();
  saveQueue(current.filter((item) => item.localId !== localId));
}

function acquireLock(): boolean {
  if (inMemorySyncing) return false;
  try {
    const now = Date.now();
    const existing = window.localStorage.getItem(LOCK_KEY);
    if (existing && now - Number(existing) < LOCK_TTL_MS) {
      return false;
    }
    window.localStorage.setItem(LOCK_KEY, String(now));
  } catch {
    // Proceed with in-memory lock if localStorage lock fails
  }
  inMemorySyncing = true;
  return true;
}

function releaseLock(): void {
  inMemorySyncing = false;
  try {
    window.localStorage.removeItem(LOCK_KEY);
  } catch {
    // Ignore
  }
}

export async function syncQueue(): Promise<void> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  if (!acquireLock()) return;

  try {
    const items = getQueuedReports().filter((i) => i.status === 'pending');
    for (const item of items) {
      const attempts = item.attempts + 1;
      try {
        const res = await createIncident({
          ...item.payload,
          source: 'offline_sync',
          idempotency_key: item.idempotency_key,
        });
        const sanitizedPayload: CreateIncidentRequest = {
          ...item.payload,
          reporter_name: undefined,
          reporter_phone: undefined,
        };
        updateReportStatus(item.localId, {
          status: 'sent',
          attempts,
          lastError: undefined,
          reference_code: res.reference_code,
          payload: sanitizedPayload,
        });
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 429) {
            const wait = err.retryAfter ?? 60;
            updateReportStatus(item.localId, {
              status: 'pending',
              attempts,
              lastError: `Rate limited. Waiting ${wait}s before retry.`,
            });
            break;
          }
          if (err.status === 408 || err.status >= 500) {
            updateReportStatus(item.localId, {
              status: 'pending',
              attempts,
              lastError: 'Server temporarily unavailable. Will retry.',
            });
            continue;
          }
          updateReportStatus(item.localId, {
            status: 'failed',
            attempts,
            lastError: err.message || 'Report could not be accepted.',
          });
        } else {
          updateReportStatus(item.localId, {
            status: 'pending',
            attempts,
            lastError: 'Connection lost. Waiting to retry.',
          });
        }
      }
    }
  } finally {
    releaseLock();
  }
}
