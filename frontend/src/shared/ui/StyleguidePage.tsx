import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  ConnectionChip,
  EmptyState,
  Field,
  IncidentCard,
  KpiTile,
  MapLegend,
  Modal,
  Skeleton,
  Tabs,
  Timeline,
  Toast,
} from './index';

function ComponentShowcase({ density }: { density: 'touch' | 'compact' }) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section
      data-density={density}
      className="flex flex-col gap-6 rounded-panel border border-rk-line bg-rk-bg p-6 text-rk-text"
    >
      <header className="flex items-center justify-between gap-2 border-b border-rk-line pb-3">
        <h2 className="text-lg font-semibold">
          Density: <span className="font-mono">{density}</span>
        </h2>
        <Badge variant="demo-data" />
      </header>

      <Card title="Buttons & Dispatch CTA">
        <div className="flex flex-wrap gap-2">
          <Button variant="primary">Approve dispatch</Button>
          <Button variant="secondary">Verify incident</Button>
          <Button variant="danger">Reject report</Button>
          <Button variant="sos">Send SOS</Button>
        </div>
      </Card>

      <Card title="Badges & Connection">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="severity" level="critical" />
          <Badge variant="severity" level="high" />
          <Badge variant="severity" level="medium" />
          <Badge variant="severity" level="low" />
          <Badge variant="severity" level="info" />
          <Badge variant="status" status="reported" />
          <Badge variant="status" status="verified" />
          <Badge variant="status" status="dispatched" />
          <Badge variant="status" status="in_progress" />
          <Badge variant="status" status="resolved" />
          <Badge variant="demo-data" />
          <ConnectionChip state="online" />
          <ConnectionChip state="reconnecting" />
          <ConnectionChip state="offline" />
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <KpiTile label="Active incidents" value={24} />
        <KpiTile label="Critical" value={3} severity="critical" />
        <KpiTile label="Teams free" value={5} severity="low" />
      </div>

      <Card title="Fields">
        <div className="grid gap-3 md:grid-cols-3">
          <Field label="Location" placeholder="Sector 4, Main Road" />
          <Field as="select" label="Category" defaultValue="flood">
            <option value="flood">Flood</option>
            <option value="fire">Fire</option>
          </Field>
          <Field
            as="textarea"
            label="Description"
            error="Please enter at least 10 characters."
            defaultValue="Short"
          />
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <IncidentCard
          referenceCode="RAK-2026-0042"
          category="Flood"
          summary="Water rising near main bridge."
          zoneName="Zone 1 (Demo)"
          severity="high"
          status="verified"
        />
        <MapLegend />
      </div>

      <Tabs
        items={[
          {
            id: 'timeline',
            label: 'Timeline',
            content: (
              <Timeline
                entries={[
                  {
                    id: '1',
                    title: 'Incident reported',
                    timestamp: '09:30 UTC',
                    note: 'Submitted via Citizen SOS',
                  },
                  {
                    id: '2',
                    title: 'Verified by operator',
                    timestamp: '09:33 UTC',
                  },
                ]}
              />
            ),
          },
          {
            id: 'empty',
            label: 'Empty & Loading',
            content: (
              <div className="flex flex-col gap-4">
                <EmptyState
                  title="No active dispatches"
                  description="Select an incident from the queue to approve dispatch."
                  action={<Button variant="secondary">Refresh queue</Button>}
                />
                <Skeleton lines={2} />
              </div>
            ),
          },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Toast message="Dispatch approved for Water Rescue Alpha" />
        <Button variant="secondary" onClick={() => setModalOpen(true)}>
          Open modal
        </Button>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Confirm dispatch"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              Approve dispatch
            </Button>
          </>
        }
      >
        Assign Water Rescue Alpha to RAK-2026-0042?
      </Modal>
    </section>
  );
}

export default function StyleguidePage() {
  return (
    <main className="min-h-screen bg-rk-bg p-6 text-rk-text">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Rakshak Design System Styleguide</h1>
          <Badge variant="demo-data" />
        </header>
        <ComponentShowcase density="touch" />
        <ComponentShowcase density="compact" />
      </div>
    </main>
  );
}
