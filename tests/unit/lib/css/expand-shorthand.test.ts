import { describe, it, expect } from 'vitest';
import { expandShorthand } from '../../../../src/lib/css/expand-shorthand';

describe('expandShorthand', () => {
  it('expands margin shorthand (1 value)', () => {
    const result = expandShorthand('margin', '8px');
    expect(result).toEqual({
      'margin-top': '8px',
      'margin-right': '8px',
      'margin-bottom': '8px',
      'margin-left': '8px',
    });
  });

  it('expands margin shorthand (2 values)', () => {
    const result = expandShorthand('margin', '8px 16px');
    expect(result).toEqual({
      'margin-top': '8px',
      'margin-right': '16px',
      'margin-bottom': '8px',
      'margin-left': '16px',
    });
  });

  it('expands margin shorthand (4 values)', () => {
    const result = expandShorthand('margin', '1px 2px 3px 4px');
    expect(result).toEqual({
      'margin-top': '1px',
      'margin-right': '2px',
      'margin-bottom': '3px',
      'margin-left': '4px',
    });
  });

  it('expands padding shorthand', () => {
    const result = expandShorthand('padding', '10px');
    expect(result).toEqual({
      'padding-top': '10px',
      'padding-right': '10px',
      'padding-bottom': '10px',
      'padding-left': '10px',
    });
  });

  it('expands overflow shorthand', () => {
    const result = expandShorthand('overflow', 'hidden auto');
    expect(result).toEqual({
      'overflow-x': 'hidden',
      'overflow-y': 'auto',
    });
  });

  it('returns null for non-shorthand properties', () => {
    expect(expandShorthand('width', '100px')).toBeNull();
    expect(expandShorthand('color', 'red')).toBeNull();
  });
});
