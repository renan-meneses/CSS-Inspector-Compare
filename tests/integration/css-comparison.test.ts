import { describe, it, expect } from 'vitest';
import { compareExpectedWithActual } from '../../src/lib/css/compare-css';
import { parseCssDeclarations } from '../../src/lib/css/parse-css';
import { normalizeCssValue, valuesAreEquivalent } from '../../src/lib/css/normalize-css';

describe('CSS Comparison Integration', () => {
  it('full comparison workflow', () => {
    const expectedCss = `
      .card {
        width: 320px;
        padding: 16px;
        border-radius: 8px;
        background-color: #ffffff;
        display: flex;
        gap: 16px;
      }
    `;

    const declarations = parseCssDeclarations(expectedCss);
    const expected: Record<string, string> = {};
    for (const dec of declarations) {
      expected[dec.property] = dec.value;
    }

    const actual = {
      width: '320px',
      'padding-top': '16px',
      'padding-right': '16px',
      'padding-bottom': '16px',
      'padding-left': '16px',
      'border-radius': '8px',
      'background-color': 'rgb(255, 255, 255)',
      display: 'flex',
      gap: '16px',
    };

    const decl = {
      selector: '.card',
      declarations: { width: '320px', padding: '16px', display: 'flex' },
      source: 'test.css',
      specificity: [0, 1, 0] as [number, number, number],
      importantProperties: [],
      matched: true,
    };

    const result = compareExpectedWithActual(expected, actual, [decl]);

    expect(result.summary.compliancePercentage).toBeGreaterThanOrEqual(80);
    expect(result.properties.length).toBeGreaterThan(0);
  });

  it('color normalization makes equivalent colors match', () => {
    expect(valuesAreEquivalent('color', '#ffffff', 'rgb(255, 255, 255)')).toBe(true);
    expect(valuesAreEquivalent('background-color', '#000', 'rgb(0, 0, 0)')).toBe(true);
    expect(valuesAreEquivalent('border-color', 'red', 'rgb(255, 0, 0)')).toBe(true);
  });

  it('zero value normalization works', () => {
    expect(normalizeCssValue('margin', '0px')).toBe('0');
    expect(normalizeCssValue('padding', '0')).toBe('0');
    expect(normalizeCssValue('border-width', '0px')).toBe('0');
  });

  it('multiple elements with same class can have different values', () => {
    const expected = { width: '320px' };
    const actual = { width: '100%' };

    const result = compareExpectedWithActual(expected, actual, []);
    expect(result.summary.mismatches).toBe(1);
  });
});
