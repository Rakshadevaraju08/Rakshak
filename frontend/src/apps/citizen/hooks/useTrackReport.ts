import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api/client';
import { getTracking } from '../../../services/incidentApi';
import { isTerminalOrClosed } from '../lib/status';
import type { IncidentTrackingResponse } from '../types';

export interface UseTrackReportResult {
  data: IncidentTrackingResponse | null;
  loading: boolean;
  refreshing: boolean;
  notFound: boolean;
  rateLimitSeconds: number | null;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => void;
}

export function useTrackReport(referenceCode: string | undefined): UseTrackReportResult {
  const [data, setData] = useState<IncidentTrackingResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [rateLimitSeconds, setRateLimitSeconds] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const dataRef = useRef<IncidentTrackingResponse | null>(null);

  const fetchReport = useCallback(async () => {
    if (!referenceCode) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (dataRef.current) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setNotFound(false);
    setRateLimitSeconds(null);
    setError(null);

    try {
      const res = await getTracking(referenceCode, controller.signal);
      if (controller.signal.aborted) return;
      dataRef.current = res;
      setData(res);
      setLastUpdated(new Date());
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof ApiError) {
        if (err.status === 404) {
          setNotFound(true);
          dataRef.current = null;
          setData(null);
        } else if (err.status === 429) {
          setRateLimitSeconds(err.retryAfter ?? 60);
        } else {
          setError('Unable to load report status. Please try again.');
        }
      } else {
        setError('Network error while checking status. Please retry.');
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [referenceCode]);

  useEffect(() => {
    dataRef.current = null;
    setData(null);
    void fetchReport();
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchReport]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const visible =
        typeof document === 'undefined' || document.visibilityState === 'visible';
      const online = typeof navigator === 'undefined' || navigator.onLine;
      const stopped = dataRef.current ? isTerminalOrClosed(dataRef.current.status) : false;
      if (visible && online && !stopped && !notFound) {
        void fetchReport();
      }
    }, 30000);
    return () => window.clearInterval(interval);
  }, [fetchReport, notFound]);

  return {
    data,
    loading,
    refreshing,
    notFound,
    rateLimitSeconds,
    error,
    lastUpdated,
    refresh: () => void fetchReport(),
  };
}
