import React from 'react';
import type { CssComparisonResult } from '../types/analysis';

interface CssComparisonTableProps {
  comparison: CssComparisonResult;
}

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  match: { bg: '#D4EDDA', text: '#28A745' },
  equivalent: { bg: '#D1ECF1', text: '#17A2B8' },
  mismatch: { bg: '#F8D7DA', text: '#DC3545' },
  missing: { bg: '#FFF3CD', text: '#856404' },
  unexpected: { bg: '#F8D7DA', text: '#DC3545' },
  overridden: { bg: '#E2E3E5', text: '#6B7280' },
  'not-applicable': { bg: '#E2E3E5', text: '#9CA3AF' },
  unavailable: { bg: '#E2E3E5', text: '#9CA3AF' },
};

export function CssComparisonTable({ comparison }: CssComparisonTableProps) {
  return (
    <div className="comparison-table-wrapper">
      <div className="comparison-summary">
        <div className="summary-stat"><span className="stat-value" style={{ color: '#28A745' }}>{comparison.summary.matches}</span> Match</div>
        <div className="summary-stat"><span className="stat-value" style={{ color: '#17A2B8' }}>{comparison.summary.equivalents}</span> Equivalent</div>
        <div className="summary-stat"><span className="stat-value" style={{ color: '#DC3545' }}>{comparison.summary.mismatches}</span> Mismatch</div>
        <div className="summary-stat"><span className="stat-value" style={{ color: '#856404' }}>{comparison.summary.missing}</span> Missing</div>
        <div className="summary-stat"><span className="stat-value" style={{ color: '#6B7280' }}>{comparison.summary.overridden}</span> Overridden</div>
      </div>

      <table className="comparison-table">
        <thead>
          <tr>
            <th>Property</th>
            <th>Expected</th>
            <th>Actual</th>
            <th>Status</th>
            <th>Explanation</th>
          </tr>
        </thead>
        <tbody>
          {comparison.properties.map((prop) => {
            const colors = STATUS_COLORS[prop.status] || STATUS_COLORS.unavailable;
            return (
              <tr key={prop.property} className={`status-${prop.status}`}>
                <td><code>{prop.property}</code></td>
                <td><code>{prop.expected || '-'}</code></td>
                <td><code>{prop.actual || '-'}</code></td>
                <td>
                  <span className="status-badge" style={{
                    background: colors.bg,
                    color: colors.text,
                    padding: '2px 8px',
                    borderRadius: 3,
                    fontSize: 10,
                    fontWeight: 500,
                    textTransform: 'lowercase',
                  }}>
                    {prop.status}
                  </span>
                </td>
                <td className="explanation">{prop.explanation}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
