export interface HelpSection {
  id: string;
  title: string;
  paragraphs: string[];
}

export const HELP_SECTIONS: HelpSection[] = [
  {
    id: 'how-to-use',
    title: 'How to Use',
    paragraphs: [
      '1. Select an emergency category (Flood, Fire, Medical, Landslide, Cyclone, or Other).',
      '2. Share your location using "Use My Current Location" or place a pin on the map.',
      '3. Add a brief description (10 to 1000 characters) and submit.',
      'Queue states: Pending means saved on this device waiting for a connection. Sent means the server received your report and issued a reference code. Failed means the server rejected the report and you can review or delete it.',
    ],
  },
  {
    id: 'privacy-and-data',
    title: 'Privacy and Data',
    paragraphs: [
      'Sent with your report: emergency category, description, coordinates (and GPS accuracy if captured), source, and a random idempotency key.',
      'Stored on this device: offline queued reports in browser localStorage (rakshak_sos_queue_v1). Once an offline report is Sent, your optional name and phone number are removed from localStorage.',
      'Photos: selected photos are previewed on this device only and are not sent with your report yet.',
      'Maps: when you open the manual map, map tiles are loaded from OpenStreetMap.',
    ],
  },
  {
    id: 'your-consent',
    title: 'Your Consent',
    paragraphs: [
      'You can submit an anonymous report without entering your name or phone number.',
      'Name and phone number are only sent to emergency responders if you tick the consent checkbox.',
    ],
  },
  {
    id: 'emergency-contacts',
    title: 'Emergency Contacts',
    paragraphs: [
      'If you are in immediate danger, call 112 (India national emergency number) directly.',
    ],
  },
  {
    id: 'faqs',
    title: 'FAQs',
    paragraphs: [
      'Can I report without internet? Yes. Your report is saved locally as Pending and will sync automatically when you are back online.',
      'How do I track my report? Open the Track tab and enter your reference code (for example, RAK-2026-0001).',
    ],
  },
  {
    id: 'emergency-guidance',
    title: 'Emergency Guidance',
    paragraphs: [
      'This app does not replace calling official emergency services (112).',
      'Submitting a report does not guarantee a specific rescue arrival time.',
    ],
  },
];
