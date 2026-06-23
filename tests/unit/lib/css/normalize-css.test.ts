import { describe, it, expect } from 'vitest';
import { normalizeCssValue, valuesAreEquivalent, isDefaultValue, normalizeCssDeclaration } from '../../../../src/lib/css/normalize-css';

describe('normalizeCssValue', () => {
  it('normalizes font-weight names to numbers', () => {
    expect(normalizeCssValue('font-weight', 'normal')).toBe('400');
    expect(normalizeCssValue('font-weight', 'bold')).toBe('700');
  });

  it('normalizes color values', () => {
    expect(normalizeCssValue('color', '#ffffff')).toBe('rgb(255, 255, 255)');
    expect(normalizeCssValue('background-color', 'red')).toBe('rgb(255, 0, 0)');
  });

  it('normalizes zero values', () => {
    expect(normalizeCssValue('width', '0px')).toBe('0');
    expect(normalizeCssValue('margin', '0')).toBe('0');
  });

  it('lowercases keywords', () => {
    expect(normalizeCssValue('display', 'BLOCK')).toBe('block');
    expect(normalizeCssValue('position', 'ABSOLUTE')).toBe('absolute');
  });
});

describe('valuesAreEquivalent', () => {
  it('detects exact matches', () => {
    expect(valuesAreEquivalent('width', '100px', '100px')).toBe(true);
    expect(valuesAreEquivalent('display', 'flex', 'flex')).toBe(true);
  });

  it('detects equivalent colors', () => {
    expect(valuesAreEquivalent('color', '#fff', 'rgb(255, 255, 255)')).toBe(true);
    expect(valuesAreEquivalent('color', 'red', 'rgb(255, 0, 0)')).toBe(true);
  });

  it('detects non-matching values', () => {
    expect(valuesAreEquivalent('width', '100px', '200px')).toBe(false);
    expect(valuesAreEquivalent('display', 'flex', 'block')).toBe(false);
  });

  it('zero and none are equivalent for some properties', () => {
    expect(valuesAreEquivalent('border-width', '0', 'none')).toBe(true);
  });
});

describe('isDefaultValue', () => {
  it('detects browser default values', () => {
    expect(isDefaultValue('display', 'inline')).toBe(true);
    expect(isDefaultValue('position', 'static')).toBe(true);
    expect(isDefaultValue('opacity', '1')).toBe(true);
  });

  it('rejects non-default values', () => {
    expect(isDefaultValue('display', 'flex')).toBe(false);
    expect(isDefaultValue('position', 'absolute')).toBe(false);
  });
});

describe('normalizeCssDeclaration', () => {
  it('parses a CSS declaration', () => {
    expect(normalizeCssDeclaration('color: red')).toEqual({ property: 'color', value: 'red' });
    expect(normalizeCssDeclaration('width: 100px;')).toEqual({ property: 'width', value: '100px' });
  });

  it('returns null for invalid declarations', () => {
    expect(normalizeCssDeclaration('')).toBeNull();
    expect(normalizeCssDeclaration('no-colon')).toBeNull();
  });
});
