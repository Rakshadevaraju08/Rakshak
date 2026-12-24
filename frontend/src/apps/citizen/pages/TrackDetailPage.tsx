import { useParams } from 'react-router-dom';

export function TrackDetailPage() {
  const { ref } = useParams<{ ref: string }>();

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold text-rk-text">Report Status</h1>
      <p className="font-mono text-sm text-rk-muted">Reference: {ref}</p>
    </section>
  );
}
