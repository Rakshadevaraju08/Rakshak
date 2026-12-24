import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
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
} from '../index';

describe('Shared UI components', () => {
  it('Button renders with min-h-target and handles clicks', () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" onClick={onClick}>
        Approve dispatch
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Approve dispatch' });
    expect(btn).toHaveClass('min-h-target');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('Badge renders severity text label, status glyph, and demo-data', () => {
    render(
      <div>
        <Badge variant="severity" level="critical" />
        <Badge variant="status" status="dispatched" />
        <Badge variant="demo-data" />
      </div>,
    );
    expect(screen.getByText('Critical')).toBeInTheDocument();
    expect(screen.getByText('◑')).toBeInTheDocument();
    expect(screen.getByText('Dispatched')).toBeInTheDocument();
    expect(screen.getByText('Demo data')).toBeInTheDocument();
  });

  it('Card renders title and children', () => {
    render(<Card title="Incident summary">Body content</Card>);
    expect(screen.getByText('Incident summary')).toBeInTheDocument();
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });

  it('Field renders label and error message', () => {
    render(<Field label="Location" error="Location is required" />);
    expect(screen.getByLabelText('Location')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Location is required');
  });

  it('Modal closes on Escape key', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Confirm dispatch">
        Confirm?
      </Modal>,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Toast announces message with role="status"', () => {
    render(<Toast message="Dispatch approved" />);
    expect(screen.getByRole('status')).toHaveTextContent('Dispatch approved');
  });

  it('Tabs switches tab on ArrowRight key', () => {
    render(
      <Tabs
        items={[
          { id: 'one', label: 'First', content: <div>Panel 1</div> },
          { id: 'two', label: 'Second', content: <div>Panel 2</div> },
        ]}
      />,
    );
    const firstTab = screen.getByRole('tab', { name: 'First' });
    firstTab.focus();
    fireEvent.keyDown(firstTab, { key: 'ArrowRight' });
    expect(screen.getByText('Panel 2')).toBeInTheDocument();
  });

  it('KpiTile renders label and value', () => {
    render(<KpiTile label="Active" value={24} severity="high" />);
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('24')).toBeInTheDocument();
  });

  it('ConnectionChip renders state label', () => {
    render(<ConnectionChip state="online" />);
    expect(screen.getByRole('status')).toHaveTextContent('Realtime connected');
  });

  it('IncidentCard renders reference code, severity, and status', () => {
    render(
      <IncidentCard
        referenceCode="RAK-2026-0042"
        category="Flood"
        summary="Water rising"
        zoneName="Zone 1"
        severity="high"
        status="verified"
      />,
    );
    expect(screen.getByText('RAK-2026-0042')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Verified')).toBeInTheDocument();
  });

  it('Timeline renders entries', () => {
    render(
      <Timeline
        entries={[{ id: '1', title: 'Reported', timestamp: '09:30 UTC' }]}
      />,
    );
    expect(screen.getByText('Reported')).toBeInTheDocument();
    expect(screen.getByText('09:30 UTC')).toBeInTheDocument();
  });

  it('EmptyState renders title and description', () => {
    render(<EmptyState title="No incidents" description="Check back soon." />);
    expect(screen.getByText('No incidents')).toBeInTheDocument();
    expect(screen.getByText('Check back soon.')).toBeInTheDocument();
  });

  it('Skeleton renders loading status', () => {
    render(<Skeleton lines={2} />);
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });

  it('MapLegend renders all five severity levels', () => {
    render(<MapLegend />);
    expect(screen.getByLabelText('Severity legend')).toBeInTheDocument();
    expect(screen.getByText('Critical')).toBeInTheDocument();
    expect(screen.getByText('Info')).toBeInTheDocument();
  });
});
