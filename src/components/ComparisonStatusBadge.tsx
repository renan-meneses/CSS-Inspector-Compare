import React from 'react';
import type { ComparisonStatus } from '../types/analysis';

interface ComparisonStatusBadgeProps {
  status: ComparisonStatus;
}

const STATUS_CONFIG: Record<ComparisonStatus, { label: string; bg: string; color: string }> = {
  match: { label: 'Match', bg: '#D4EDDA', color: '#28A745' },
  equivalent: { label: 'Equivalent', bg: '#D1ECF1', color: '#17A2B8' },
  mismatch: { label: 'Mismatch', bg: '#F8D7DA', color: '#DC3545' },
  missing: { label: 'Missing', bg: '#FFF3CD', color: '#856404' },
  unexpected: { label: 'Unexpected', bg: '#F8D7DA', color: '#DC3545' },
  overridden: { label: 'Overridden', bg: '#E2E3E5', color: '#6B7280' },
  'not-applicable': { label: 'N/A', bg: '#E2E3E5', color: '#9CA3AF' },
  unavailable: { label: 'Unavailable', bg: '#E2E3E5', color: '#9CA3AF' },
};

export function ComparisonStatusBadge({ status }: ComparisonStatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`status-badge status-${status}`}
      role="status"
      aria-label={config.label}
      style={{
        background: config.bg,
        color: config.color,
        padding: '2px 8px',
        borderRadius: 3,
        fontSize: 10,
        fontWeight: 500,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
      }}
    >
      <span aria-hidden="true">{getStatusIcon(status)}</span>
      {config.label}
    </span>
  );
}

function getStatusIcon(status: ComparisonStatus): string {
  switch (status) {
    case 'match': return '✓';
    case 'equivalent': return '≈';
    case 'mismatch': return '✗';
    case 'missing': return '○';
    case 'unexpected': return '!';
    case 'overridden': return '⊘';
    case 'not-applicable': return '—';
    case 'unavailable': return '?';
  }
}
