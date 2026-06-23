import type { AnalysisProject } from '../../types/analysis';

export interface ExportJsonOptions {
  pretty?: boolean;
}

export function exportAsJson(project: AnalysisProject, options?: ExportJsonOptions): string {
  const sanitized = sanitizeForExport(project);
  const space = options?.pretty !== false ? 2 : 0;
  return JSON.stringify(sanitized, null, space);
}

function sanitizeForExport(project: AnalysisProject): Record<string, unknown> {
  return {
    name: project.name,
    pageUrl: project.pageUrl,
    pageTitle: project.pageTitle,
    origin: project.origin,
    analyzedAt: project.createdAt,
    viewport: project.viewport,
    summary: {
      totalClasses: project.classes.length,
      expectedCssCount: Object.keys(project.expectedCssByClass).length,
    },
    classes: project.classes.map((cls) => ({
      className: cls.className,
      elementCount: cls.elementCount,
      comparison: cls.comparison
        ? {
            summary: cls.comparison.summary,
            properties: cls.comparison.properties.map((prop) => ({
              property: prop.property,
              expected: prop.expected,
              actual: prop.actual,
              status: prop.status,
              explanation: prop.explanation,
            })),
          }
        : null,
    })),
    expectedCssByClass: project.expectedCssByClass,
    exportedAt: new Date().toISOString(),
  };
}
