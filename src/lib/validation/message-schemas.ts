import { z } from 'zod';

export const AnalyzePageRequestSchema = z.object({
  options: z.object({
    maxElements: z.number().int().positive().max(5000).optional(),
    includeHidden: z.boolean().optional(),
    includePseudoElements: z.boolean().optional(),
    includeInherited: z.boolean().optional(),
    visibleOnly: z.boolean().optional(),
    properties: z.array(z.string()).max(200).optional(),
  }).optional(),
});

export const SaveExpectedCssSchema = z.object({
  className: z.string().min(1).max(1000),
  css: z.string().max(100000),
});

export const CompareCssSchema = z.object({
  className: z.string().min(1).max(1000),
  css: z.string().max(100000),
});

export const HighlightElementSchema = z.object({
  elementId: z.string().min(1).max(100),
});

export const ExportReportSchema = z.object({
  format: z.enum(['json', 'html', 'markdown']),
  projectId: z.string().min(1).max(100),
});

export const ToggleOverlaysSchema = z.object({
  enabled: z.boolean(),
});

export const LoadAnalysisSchema = z.object({
  projectId: z.string().min(1).max(100),
});

export const SaveAnalysisSchema = z.object({
  name: z.string().max(200).optional(),
});

export const SettingsUpdateSchema = z.record(z.string(), z.unknown());

export function validateMessage(type: string, payload: unknown): { success: true; data: unknown } | { success: false; error: string } {
  try {
    switch (type) {
      case 'ANALYZE_PAGE':
        return { success: true, data: AnalyzePageRequestSchema.parse(payload) };
      case 'SAVE_EXPECTED_CSS':
        return { success: true, data: SaveExpectedCssSchema.parse(payload) };
      case 'COMPARE_CSS':
        return { success: true, data: CompareCssSchema.parse(payload) };
      case 'HIGHLIGHT_ELEMENT':
        return { success: true, data: HighlightElementSchema.parse(payload) };
      case 'EXPORT_REPORT':
        return { success: true, data: ExportReportSchema.parse(payload) };
      case 'TOGGLE_OVERLAYS':
        return { success: true, data: ToggleOverlaysSchema.parse(payload) };
      case 'LOAD_ANALYSIS':
        return { success: true, data: LoadAnalysisSchema.parse(payload) };
      case 'SAVE_ANALYSIS':
        return { success: true, data: SaveAnalysisSchema.parse(payload) };
      case 'SETTINGS_UPDATED':
        return { success: true, data: SettingsUpdateSchema.parse(payload) };
      case 'START_ELEMENT_PICKER':
      case 'STOP_ELEMENT_PICKER':
      case 'CLEAR_HIGHLIGHT':
      case 'GET_ANALYSIS_STATE':
      case 'OPEN_SIDE_PANEL':
        return { success: true, data: undefined };
      default:
        return { success: false, error: `Unknown message type: ${type}` };
    }
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ') };
    }
    return { success: false, error: 'Validation failed' };
  }
}
