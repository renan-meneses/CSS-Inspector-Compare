import { describe, it, expect } from 'vitest';
import { parseUnitValue, normalizeUnit, unitsAreEquivalent } from '../../../../src/lib/css/normalize-units';

describe('parseUnitValue', () => {
  it('parses px values', () => {
    expect(parseUnitValue('16px')).toEqual({ value: 16, unit: 'px' });
  });

  it('parses rem values', () => {
    expect(parseUnitValue('1.5rem')).toEqual({ value: 1.5, unit: 'rem' });
  });

  it('parses unitless values', () => {
    expect(parseUnitValue('0')).toEqual({ value: 0, unit: '' });
    expect(parseUnitValue('100')).toEqual({ value: 100, unit: '' });
  });

  it('returns null for invalid values', () => {
    expect(parseUnitValue('auto')).toBeNull();
    expect(parseUnitValue('none')).toBeNull();
  });
});

describe('normalizeUnit', () => {
  it('normalizes zero values', () => {
    expect(normalizeUnit('0px')).toBe('0');
    expect(normalizeUnit('0rem')).toBe('0');
    expect(normalizeUnit('0')).toBe('0');
  });

  it('preserves non-zero values', () => {
    expect(normalizeUnit('16px')).toBe('16px');
    expect(normalizeUnit('1.5rem')).toBe('1.5rem');
    expect(normalizeUnit('100%')).toBe('100%');
  });

  it('lowercases unit', () => {
    expect(normalizeUnit('16PX')).toBe('16px');
  });
});

describe('unitsAreEquivalent', () => {
  it('same units with same values are equivalent', () => {
    expect(unitsAreEquivalent('16px', '16px')).toBe(true);
    expect(unitsAreEquivalent('2rem', '2rem')).toBe(true);
  });

  it('zero in any unit is equivalent', () => {
    expect(unitsAreEquivalent('0', '0px')).toBe(true);
    expect(unitsAreEquivalent('0px', '0rem')).toBe(true);
  });

  it('rem and px can be equivalent with context', () => {
    expect(unitsAreEquivalent('2rem', '32px', { rootFontSize: 16 })).toBe(true);
  });

  it('returns false for non-equivalent values', () => {
    expect(unitsAreEquivalent('16px', '32px')).toBe(false);
  });
});
