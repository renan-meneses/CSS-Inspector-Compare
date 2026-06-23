import { describe, it, expect } from 'vitest';
import { exportAsHtml } from '../../../../src/lib/export/export-html';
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
        properties: [],
        summary: {
          totalExpected: 0, totalActual: 0, matches: 0, equivalents: 0,
          mismatches: 0, missing: 0, overridden: 0, unexpected: 0,
          notApplicable: 0, unavailable: 0, compliancePercentage: 100,
        },
        analyzedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  ],
  expectedCssByClass: {},
  settingsSnapshot: {},
};

describe('exportAsHtml', () => {
  it('generates valid HTML', () => {
    const result = exportAsHtml(mockProject);
    expect(result).toContain('<!DOCTYPE html>');
    expect(result).toContain('CSS Inspector Compare');
    expect(result).toContain('.card');
    expect(result).toContain('Example Page');
  });

  it('escapes HTML in content', () => {
    const projectWithXss: AnalysisProject = {
      ...mockProject,
      pageTitle: '<script>alert("xss")</script>',
    };
    const result = exportAsHtml(projectWithXss);
    expect(result).not.toContain('<script>');
    expect(result).toContain('&lt;script&gt;');
  });
});
