import { describe, it, expect } from 'vitest';
import { isPropertyApplicable, getNotApplicableReason } from '../../../../src/lib/css/property-applicability';

describe('isPropertyApplicable', () => {
  it('flex properties only apply to flex containers', () => {
    expect(isPropertyApplicable('justify-content', 'flex', 'static')).toBe(true);
    expect(isPropertyApplicable('justify-content', 'block', 'static')).toBe(false);
    expect(isPropertyApplicable('align-items', 'inline-flex', 'static')).toBe(true);
  });

  it('grid properties only apply to grid containers', () => {
    expect(isPropertyApplicable('grid-template-columns', 'grid', 'static')).toBe(true);
    expect(isPropertyApplicable('grid-template-columns', 'block', 'static')).toBe(false);
  });

  it('position properties do not apply to static elements', () => {
    expect(isPropertyApplicable('top', 'block', 'static')).toBe(false);
    expect(isPropertyApplicable('left', 'block', 'relative')).toBe(true);
    expect(isPropertyApplicable('z-index', 'block', 'static')).toBe(false);
    expect(isPropertyApplicable('z-index', 'block', 'relative')).toBe(true);
  });

  it('general properties always apply', () => {
    expect(isPropertyApplicable('color', 'block', 'static')).toBe(true);
    expect(isPropertyApplicable('background-color', 'flex', 'relative')).toBe(true);
  });
});

describe('getNotApplicableReason', () => {
  it('returns reason for flex properties on non-flex elements', () => {
    const reason = getNotApplicableReason('justify-content', 'block', 'static');
    expect(reason).toContain('flex containers');
  });

  it('returns reason for position properties on static elements', () => {
    const reason = getNotApplicableReason('top', 'block', 'static');
    expect(reason).toContain('statically positioned');
  });

  it('returns null for applicable properties', () => {
    expect(getNotApplicableReason('color', 'block', 'static')).toBeNull();
  });
});
