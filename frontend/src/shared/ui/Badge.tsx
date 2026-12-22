import type { ReactNode } from 'react';

export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type IncidentStatus =
  | 'reported'
  | 'verified'
  | 'dispatched'
  | 'in_progress'
  | 'resolved';

const SEVERITY_CLASSES: Record<SeverityLevel, string> = {
  critical: 'bg-sev-critical/15 text-sev-critical border-sev-critical/40',
  high: 'bg-sev-high/15 text-sev-high border-sev-high/40',
  medium: 'bg-sev-medium/15 text-sev-medium border-sev-medium/40',
  low: 'bg-sev-low/15 text-sev-low border-sev-low/40',
  info: 'bg-sev-info/15 text-sev-info border-sev-info/40',
};

const SEVERITY_LABELS: Record<SeverityLevel, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  info: 'Info',
};

const STATUS_GLYPHS: Record<IncidentStatus, string> = {
  reported: '○',
  verified: '◔',
  dispatched: '◑',
  in_progress: '◕',
  resolved: '●',
};

const STATUS_LABELS: Record<IncidentStatus, string> = {
  reported: 'Reported',
  verified: 'Verified',
  dispatched: 'Dispatched',
  in_progress: 'In progress',
  resolved: 'Resolved',
};

export interface SeverityBadgeProps {
  variant: 'severity';
  level: SeverityLevel;
  children?: ReactNode;
}

export interface StatusBadgeProps {
  variant: 'status';
  status: IncidentStatus;
  children?: ReactNode;
}

export interface DemoBadgeProps {
  variant: 'demo-data';
  children?: ReactNode;
}

export type BadgeProps = SeverityBadgeProps | StatusBadgeProps | DemoBadgeProps;

export function Badge(props: BadgeProps) {
  if (props.variant === 'severity') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${SEVERITY_CLASSES[props.level]}`}
      >
        {props.children ?? SEVERITY_LABELS[props.level]}
      </span>
    );
  }

  if (props.variant === 'status') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rk-line bg-rk-surface px-2.5 py-0.5 text-xs font-medium text-rk-text">
        <span aria-hidden="true">{STATUS_GLYPHS[props.status]}</span>
        <span>{props.children ?? STATUS_LABELS[props.status]}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-rk-line bg-rk-raised px-2.5 py-0.5 text-xs font-medium text-rk-muted">
      {props.children ?? 'Demo data'}
    </span>
  );
}
