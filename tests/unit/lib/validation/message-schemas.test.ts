import { describe, it, expect } from 'vitest';
import { validateMessage } from '../../../../src/lib/validation/message-schemas';

describe('validateMessage', () => {
  it('validates ANALYZE_PAGE messages', () => {
    const result = validateMessage('ANALYZE_PAGE', {});
    expect(result.success).toBe(true);
  });

  it('validates ANALYZE_PAGE with options', () => {
    const result = validateMessage('ANALYZE_PAGE', {
      options: { maxElements: 100, visibleOnly: true },
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid ANALYZE_PAGE options', () => {
    const result = validateMessage('ANALYZE_PAGE', {
      options: { maxElements: -1 },
    });
    expect(result.success).toBe(false);
  });

  it('validates HIGHLIGHT_ELEMENT messages', () => {
    const result = validateMessage('HIGHLIGHT_ELEMENT', { elementId: 'el-1' });
    expect(result.success).toBe(true);
  });

  it('rejects HIGHLIGHT_ELEMENT without elementId', () => {
    const result = validateMessage('HIGHLIGHT_ELEMENT', {});
    expect(result.success).toBe(false);
  });

  it('validates EXPORT_REPORT messages', () => {
    const result = validateMessage('EXPORT_REPORT', { format: 'json', projectId: 'proj-1' });
    expect(result.success).toBe(true);
  });

  it('rejects EXPORT_REPORT with invalid format', () => {
    const result = validateMessage('EXPORT_REPORT', { format: 'pdf', projectId: 'proj-1' });
    expect(result.success).toBe(false);
  });

  it('handles unknown message types', () => {
    const result = validateMessage('UNKNOWN_TYPE', {});
    expect(result.success).toBe(false);
  });

  it('validates messages with no payload', () => {
    const result = validateMessage('START_ELEMENT_PICKER', undefined);
    expect(result.success).toBe(true);
  });
});
