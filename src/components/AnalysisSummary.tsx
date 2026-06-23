import React from 'react';
import type { PageAnalysisSummary } from '../types/analysis';

interface AnalysisSummaryProps {
  summary: PageAnalysisSummary;
}

export function AnalysisSummary({ summary }: AnalysisSummaryProps) {
  const stats = [
    { label: 'Elements', value: summary.totalElements },
    { label: 'Classes', value: summary.totalClasses },
    { label: 'Visible', value: summary.visibleElements },
    { label: 'Hidden', value: summary.hiddenElements },
    { label: 'Conflicting', value: summary.conflictingClasses },
    { label: 'With Expected CSS', value: summary.classesWithExpectedCss },
  ];

  return (
    <div className="analysis-summary">
      {stats.map((stat) => (
        <div key={stat.label} className="summary-stat">
          <div className="stat-value">{stat.value}</div>
          <div className="stat-label">{stat.label}</div>
        </div>
      ))}
      <div className="summary-stat">
        <div className="stat-value">{summary.analysisDuration}ms</div>
        <div className="stat-label">Duration</div>
      </div>
    </div>
  );
}
