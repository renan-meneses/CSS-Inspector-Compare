import { describe, it, expect } from 'vitest';
import { exportAsMarkdown } from '../../../../src/lib/export/export-markdown';
import type { AnalysisProject } from '../../../../src/types/analysis';

const mockProject: AnalysisProject = {
  id: 'test-1',
  name: 'Test',
  pageUrl: 'https://example.com',
  pageTitle: 'Example Page',
  origin: 'https://example.com',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  viewport: { width: 1920, height: 1080, devicePixelRatio: 1 },
  classes: [
    {
      className: '.card',
      elementCount: 5,
      visibleElementCount: 5,
      sampleElements: [],
      commonComputedStyles: {},
      conflictingComputedStyles: {},
      declaredRules: [],
      sourceFiles: ['style.css'],
      comparison: {
        properties: [
          { property: 'display', expected: 'flex', actual: 'flex', status: 'match', explanation: 'Values match.' },
          { property: 'width', expected: '300px', actual: '200px', status: 'mismatch', explanation: 'Width differs.' },
        ],
        summary: {
          totalExpected: 2, totalActual: 2, matches: 1, equivalents: 0,
          mismatches: 1, missing: 0, overridden: 0, unexpected: 0,
          notApplicable: 0, unavailable: 0, compliancePercentage: 50,
        },
        analyzedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  ],
  expectedCssByClass: {},
  settingsSnapshot: {},
};

describe('exportAsMarkdown', () => {
  it('generates valid markdown', () => {
    const result = exportAsMarkdown(mockProject);
    expect(result).toContain('# CSS Inspector Compare Report');
    expect(result).toContain('.card');
    expect(result).toContain('| display |');
    expect(result).toContain('50%');
  });
});
