import React from 'react';

interface FilterOption {
  id: string;
  label: string;
}

interface AnalysisFiltersProps {
  filters: Record<string, boolean>;
  onToggleFilter: (filterId: string) => void;
}

const DEFAULT_FILTERS: FilterOption[] = [
  { id: 'visible', label: 'Visible Elements' },
  { id: 'in-viewport', label: 'In Viewport' },
  { id: 'has-mismatches', label: 'Has Mismatches' },
  { id: 'has-inline', label: 'Has Inline Styles' },
  { id: 'has-important', label: 'Uses !important' },
  { id: 'has-conflicts', label: 'Conflicting Styles' },
  { id: 'has-expected', label: 'Has Expected CSS' },
];

export function AnalysisFilters({ filters, onToggleFilter }: AnalysisFiltersProps) {
  return (
    <div className="analysis-filters" role="group" aria-label="Analysis filters">
      {DEFAULT_FILTERS.map((filter) => (
        <label key={filter.id} className="filter-item">
          <input
            type="checkbox"
            checked={filters[filter.id] ?? false}
            onChange={() => onToggleFilter(filter.id)}
          />
          <span>{filter.label}</span>
        </label>
      ))}
    </div>
  );
}
