import { describe, it, expect } from 'vitest';
import { validateSettings, ExtensionSettingsSchema } from '../../../../src/lib/validation/settings-schemas';

describe('validateSettings', () => {
  it('validates complete settings', () => {
    const settings = {
      defaultProperties: ['display', 'width'],
      maxElements: 500,
      includeHidden: false,
      includePseudoElements: false,
      includeInherited: false,
      visibleOnly: true,
      strictMode: false,
      autoAnalyze: false,
      enableOverlays: true,
      overlayOpacity: 0.3,
      overlayColor: '#4A90D9',
      ignoredSelectors: [],
      ignoredClassPatterns: [],
      generatedClassPatterns: ['^css-'],
      storageBehavior: 'save-automatic',
      exportFormat: 'json',
      theme: 'system',
      language: 'en',
    };
    expect(() => validateSettings(settings)).not.toThrow();
  });

  it('rejects negative maxElements', () => {
    const settings = { maxElements: -1 };
    expect(() => ExtensionSettingsSchema.parse(settings)).toThrow();
  });

  it('rejects maxElements over 5000', () => {
    const settings = { maxElements: 10000 };
    expect(() => ExtensionSettingsSchema.parse(settings)).toThrow();
  });

  it('rejects invalid overlayOpacity', () => {
    const settings = { overlayOpacity: 2 };
    expect(() => ExtensionSettingsSchema.parse(settings)).toThrow();
  });

  it('provides defaults for missing values', () => {
    const result = ExtensionSettingsSchema.parse({});
    expect(result.maxElements).toBe(500);
    expect(result.theme).toBe('system');
    expect(result.strictMode).toBe(false);
  });
});
