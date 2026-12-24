import { PhoneCall } from 'lucide-react';
import { Accordion } from '../components/Accordion';
import { HELP_SECTIONS } from '../content/help';

export function HelpPage() {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold text-rk-text">Emergency Help & Privacy</h1>

      <a
        href="tel:112"
        className="inline-flex items-center justify-center gap-2 rounded-control bg-rk-sos px-4 text-sm font-semibold text-rk-text min-h-target"
      >
        <PhoneCall className="h-4 w-4" aria-hidden="true" />
        <span>Call 112 (Emergency)</span>
      </a>

      <Accordion sections={HELP_SECTIONS} />
    </section>
  );
}
