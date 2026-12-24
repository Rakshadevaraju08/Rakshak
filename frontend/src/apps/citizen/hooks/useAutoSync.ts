import { useEffect } from 'react';
import { syncQueue } from '../services/offlineQueue';

export function useAutoSync(): void {
  useEffect(() => {
    if (typeof navigator === 'undefined' || navigator.onLine) {
      void syncQueue();
    }

    const handleOnline = () => {
      void syncQueue();
    };

    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, []);
}
