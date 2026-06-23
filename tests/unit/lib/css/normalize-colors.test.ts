import { describe, it, expect } from 'vitest';
import { normalizeColor, colorsAreEquivalent, parseColor } from '../../../../src/lib/css/normalize-colors';

describe('normalizeColor', () => {
  it('normalizes hex colors to rgb', () => {
    expect(normalizeColor('#ffffff')).toBe('rgb(255, 255, 255)');
    expect(normalizeColor('#000000')).toBe('rgb(0, 0, 0)');
    expect(normalizeColor('#ff0000')).toBe('rgb(255, 0, 0)');
  });

  it('normalizes shorthand hex colors', () => {
    expect(normalizeColor('#fff')).toBe('rgb(255, 255, 255)');
    expect(normalizeColor('#000')).toBe('rgb(0, 0, 0)');
    expect(normalizeColor('#f00')).toBe('rgb(255, 0, 0)');
  });

  it('normalizes named colors', () => {
    expect(normalizeColor('red')).toBe('rgb(255, 0, 0)');
    expect(normalizeColor('blue')).toBe('rgb(0, 0, 255)');
    expect(normalizeColor('transparent')).toBe('rgba(0, 0, 0, 0)');
  });

  it('handles rgb format', () => {
    expect(normalizeColor('rgb(255, 255, 255)')).toBe('rgb(255, 255, 255)');
    expect(normalizeColor('RGB(0, 0, 0)')).toBe('rgb(0, 0, 0)');
  });

  it('handles rgba format', () => {
    expect(normalizeColor('rgba(255, 0, 0, 0.5)')).toBe('rgba(255, 0, 0, 0.5)');
  });
});

describe('parseColor', () => {
  it('parses hex colors', () => {
    const result = parseColor('#ff8800');
    expect(result).toEqual({ r: 255, g: 136, b: 0, a: 1 });
  });

  it('parses rgb colors', () => {
    const result = parseColor('rgb(100, 200, 50)');
    expect(result).toEqual({ r: 100, g: 200, b: 50, a: 1 });
  });

  it('returns null for invalid colors', () => {
    expect(parseColor('not-a-color')).toBeNull();
    expect(parseColor('')).toBeNull();
  });
});

describe('colorsAreEquivalent', () => {
  it('detects equivalent colors', () => {
    expect(colorsAreEquivalent('#ffffff', 'rgb(255, 255, 255)')).toBe(true);
    expect(colorsAreEquivalent('#000', 'rgb(0, 0, 0)')).toBe(true);
    expect(colorsAreEquivalent('red', 'rgb(255, 0, 0)')).toBe(true);
  });

  it('detects non-equivalent colors', () => {
    expect(colorsAreEquivalent('#ffffff', '#000000')).toBe(false);
    expect(colorsAreEquivalent('red', 'blue')).toBe(false);
  });
});
