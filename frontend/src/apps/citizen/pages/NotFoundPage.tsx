import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="flex flex-col items-center justify-center gap-4 py-12 text-center">
      <h1 className="text-xl font-semibold text-rk-text">Page Not Found</h1>
      <p className="text-sm text-rk-muted">
        The page you requested does not exist.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center rounded-control bg-rk-accent px-4 text-sm font-medium text-rk-on-accent min-h-target"
      >
        Return to SOS Home
      </Link>
    </section>
  );
}
