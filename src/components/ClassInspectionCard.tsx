import React from 'react';
import type { CssClassInspection } from '../types/analysis';
import { ComparisonStatusBadge } from './ComparisonStatusBadge';

interface ClassInspectionCardProps {
  inspection: CssClassInspection;
  onClick: () => void;
}

export function ClassInspectionCard({ inspection, onClick }: ClassInspectionCardProps) {
  return (
    <div className="class-inspection-card" onClick={onClick} role="button" tabIndex={0} aria-label={`Inspect class ${inspection.className}`}>
      <div className="card-header">
        <h3 className="class-name">{inspection.className}</h3>
        {inspection.comparison && (
          <span className="compliance-percentage" style={{
            fontSize: 12,
            fontWeight: 600,
            color: inspection.comparison.summary.compliancePercentage >= 80 ? '#28A745' : '#DC3545',
          }}>
            {inspection.comparison.summary.compliancePercentage}%
          </span>
        )}
      </div>
      <div className="card-meta">
        <span>{inspection.elementCount} elements</span>
        <span>{inspection.visibleElementCount} visible</span>
        <span>{inspection.sourceFiles.length} sources</span>
      </div>
      {inspection.comparison && (
        <div className="card-statuses" style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>
          {inspection.comparison.summary.mismatches > 0 && (
            <ComparisonStatusBadge status="mismatch" />
          )}
          {inspection.comparison.summary.missing > 0 && (
            <ComparisonStatusBadge status="missing" />
          )}
          {inspection.comparison.summary.overridden > 0 && (
            <ComparisonStatusBadge status="overridden" />
          )}
        </div>
      )}
    </div>
  );
}
