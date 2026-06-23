import React from 'react';
import type { CssClassInspection } from '../types/analysis';

interface ClassListProps {
  classes: CssClassInspection[];
  selectedClassName?: string;
  onSelectClass: (cls: CssClassInspection) => void;
}

export function ClassList({ classes, selectedClassName, onSelectClass }: ClassListProps) {
  return (
    <div className="class-list">
      {classes.map((cls) => (
        <div
          key={cls.className}
          className={`class-item ${cls.className === selectedClassName ? 'selected' : ''}`}
          onClick={() => onSelectClass(cls)}
        >
          <div className="class-name">{cls.className}</div>
          <div className="class-meta">
            <span className="count">{cls.elementCount} elements</span>
            {cls.comparison && (
              <span className={`compliance ${
                cls.comparison.summary.compliancePercentage >= 80 ? 'high' :
                cls.comparison.summary.compliancePercentage >= 50 ? 'medium' : 'low'
              }`}>
                {cls.comparison.summary.compliancePercentage}%
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
