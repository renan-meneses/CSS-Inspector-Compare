import { z } from 'zod';

export const ExtensionSettingsSchema = z.object({
  defaultProperties: z.array(z.string()).max(200).default([]),
  maxElements: z.number().int().positive().max(5000).default(500),
  includeHidden: z.boolean().default(false),
  includePseudoElements: z.boolean().default(false),
  includeInherited: z.boolean().default(false),
  visibleOnly: z.boolean().default(true),
  strictMode: z.boolean().default(false),
  autoAnalyze: z.boolean().default(false),
  enableOverlays: z.boolean().default(true),
  overlayOpacity: z.number().min(0).max(1).default(0.3),
  overlayColor: z.string().default('#4A90D9'),
  ignoredSelectors: z.array(z.string()).default([]),
  ignoredClassPatterns: z.array(z.string()).default([]),
  generatedClassPatterns: z.array(z.string()).default([
    '^css-[a-z0-9]+$',
    '^sc-[a-zA-Z0-9]+$',
    '^jsx-[0-9]+$',
    '^ng-star-inserted$',
    '^_[0-9a-z]+_[0-9a-z]+$',
  ]),
  storageBehavior: z.enum(['save-automatic', 'save-manual', 'save-on-exit']).default('save-automatic'),
  exportFormat: z.enum(['json', 'html', 'markdown']).default('json'),
  theme: z.enum(['light', 'dark', 'system']).default('system'),
  language: z.string().default('en'),
});

export function validateSettings(data: unknown) {
  return ExtensionSettingsSchema.parse(data);
}
