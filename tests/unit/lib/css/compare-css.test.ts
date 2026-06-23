import { describe, it, expect } from 'vitest';
import { compareExpectedWithActual } from '../../../../src/lib/css/compare-css';
import type { DeclaredCssRule } from '../../../../src/types/analysis';

describe('compareExpectedWithActual', () => {
  it('reports match when values are equal', () => {
    const expected = { width: '100px', display: 'flex' };
    const actual = { width: '100px', display: 'flex' };
    const result = compareExpectedWithActual(expected, actual, []);

    expect(result.summary.matches).toBe(2);
    expect(result.summary.mismatches).toBe(0);
    expect(result.properties.every((p) => p.status === 'match')).toBe(true);
  });

  it('reports match for normalized colors', () => {
    const expected = { color: '#ffffff' };
    const actual = { color: 'rgb(255, 255, 255)' };
    const result = compareExpectedWithActual(expected, actual, []);

    expect(result.summary.matches).toBe(1);
    expect(result.properties[0].status).toBe('match');
  });

  it('reports mismatches for differing values', () => {
    const expected = { width: '200px' };
    const actual = { width: '100px' };
    const result = compareExpectedWithActual(expected, actual, []);

    expect(result.summary.mismatches).toBe(1);
    expect(result.properties[0].status).toBe('mismatch');
  });

  it('reports missing properties', () => {
    const expected = { width: '100px', display: 'flex' };
    const actual = { width: '100px' };
    const result = compareExpectedWithActual(expected, actual, []);

    expect(result.summary.missing).toBe(1);
  });

  it('reports unexpected properties in strict mode', () => {
    const expected = { width: '100px' };
    const actual = { width: '100px', display: 'flex', color: 'red' };
    const result = compareExpectedWithActual(expected, actual, [], { strictMode: true });

    expect(result.summary.unexpected).toBe(2);
  });

  it('does not report unexpected properties when strict mode is off', () => {
    const expected = { width: '100px' };
    const actual = { width: '100px', display: 'flex', color: 'red' };
    const result = compareExpectedWithActual(expected, actual, [], { strictMode: false });

    expect(result.summary.unexpected).toBe(0);
  });

  it('reports overridden properties', () => {
    const expected = { width: '100px' };
    const actual = { width: '200px' };
    const rules: DeclaredCssRule[] = [
      {
        selector: '.base',
        declarations: { width: '100px' },
        source: 'test.css',
        specificity: [0, 1, 0],
        importantProperties: [],
        matched: false,
      },
      {
        selector: '.override',
        declarations: { width: '200px' },
        source: 'test.css',
        specificity: [0, 2, 0],
        importantProperties: [],
        matched: true,
      },
    ];
    const result = compareExpectedWithActual(expected, actual, rules);

    expect(result.summary.overridden).toBe(1);
  });

  it('calculates compliance percentage correctly', () => {
    const expected = { width: '100px', display: 'flex', color: '#000' };
    const actual = { width: '100px', display: 'flex', color: 'rgb(0, 0, 0)' };
    const result = compareExpectedWithActual(expected, actual, []);

    expect(result.summary.compliancePercentage).toBe(100);
  });
});
