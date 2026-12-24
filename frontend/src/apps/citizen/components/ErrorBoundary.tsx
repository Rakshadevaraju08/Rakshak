import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Citizen app error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex min-h-screen flex-col items-center justify-center bg-rk-bg p-6 text-center text-rk-text"
        >
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm text-rk-muted">
            Please return to the SOS Home screen and try again.
          </p>
          <a
            href="/"
            className="mt-4 inline-flex items-center justify-center rounded-control bg-rk-accent px-4 text-sm font-medium text-rk-on-accent min-h-target"
          >
            Return to SOS Home
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}
