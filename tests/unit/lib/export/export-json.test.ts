import { describe, it, expect } from 'vitest';
import { exportAsJson } from '../../../../src/lib/export/export-json';
import type { AnalysisProject } from '../../../../src/types/analysis';

const mockProject: AnalysisProject = {
  id: 'test-1',
  name: 'Test Page',
  pageUrl: 'https://example.com',
  pageTitle: 'Example',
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
      commonComputedStyles: { display: 'flex', width: '300px' },
      conflictingComputedStyles: {},
      declaredRules: [],
      sourceFiles: ['styles.css'],
      expectedCss: { display: 'flex', width: '300px' },
      comparison: {
        properties: [
          { property: 'display', expected: 'flex', actual: 'flex', status: 'match', explanation: 'Values are equal.' },
          { property: 'width', expected: '300px', actual: '300px', status: 'match', explanation: 'Values are equal.' },
        ],
        summary: {
          totalExpected: 2, totalActual: 2, matches: 2, equivalents: 0,
          mismatches: 0, missing: 0, overridden: 0, unexpected: 0,
          notApplicable: 0, unavailable: 0, compliancePercentage: 100,
        },
        analyzedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  ],
  expectedCssByClass: { '.card': 'display: flex;\nwidth: 300px;' },
  settingsSnapshot: {},
};

describe('exportAsJson', () => {
  it('exports project as JSON string', () => {
    const result = exportAsJson(mockProject);
    const parsed = JSON.parse(result);
    expect(parsed.name).toBe('Test Page');
    expect(parsed.pageUrl).toBe('https://example.com');
    expect(parsed.classes).toHaveLength(1);
    expect(parsed.classes[0].className).toBe('.card');
  });

  it('does not include sensitive fields', () => {
    const result = exportAsJson(mockProject);
    const parsed = JSON.parse(result);
    expect(parsed.id).toBeUndefined();
    expect(parsed.settingsSnapshot).toBeUndefined();
  });
});
