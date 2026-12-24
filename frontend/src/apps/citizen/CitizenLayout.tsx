import { useEffect, useRef } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { BottomNav } from './components/BottomNav';
import { ConnectionBadge } from './components/ConnectionBadge';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useAutoSync } from './hooks/useAutoSync';

export function CitizenLayout() {
  useAutoSync();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    mainRef.current?.focus();
  }, [pathname]);
  return (
    <ErrorBoundary>
      <div
        data-density="touch"
        className="flex min-h-screen justify-center bg-rk-bg text-rk-text"
      >
        <div className="flex min-h-screen w-full max-w-[430px] flex-col border-x border-rk-line bg-rk-bg">
          <a
            href="#citizen-main"
            className="sr-only focus:not-sr-only focus:p-3 focus:text-rk-accent"
          >
            Skip to content
          </a>

          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-rk-line bg-rk-surface px-4 py-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-rk-sos" aria-hidden="true" />
              <span className="text-base font-semibold text-rk-text">Rakshak SOS</span>
            </div>
            <ConnectionBadge />
          </header>

          <main
            ref={mainRef}
            id="citizen-main"
            tabIndex={-1}
            className="flex-1 p-4 focus:outline-none"
          >
            <Outlet />
          </main>

          <BottomNav />
        </div>
      </div>
    </ErrorBoundary>
  );
}
