import { describe, it, expect } from 'vitest';
import { parseCssDeclarations, parseCssRules, parseCssBlock, parseCssSelector } from '../../../../src/lib/css/parse-css';

describe('parseCssDeclarations', () => {
  it('parses single declarations', () => {
    const result = parseCssDeclarations('color: red;');
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ property: 'color', value: 'red', important: false });
  });

  it('parses multiple declarations', () => {
    const result = parseCssDeclarations('width: 100px; height: 200px;');
    expect(result).toHaveLength(2);
    expect(result[1]).toEqual({ property: 'height', value: '200px', important: false });
  });

  it('detects !important', () => {
    const result = parseCssDeclarations('color: red !important;');
    expect(result[0].important).toBe(true);
    expect(result[0].value).toBe('red');
  });
});

describe('parseCssRules', () => {
  it('parses CSS rules', () => {
    const css = '.card { width: 100px; height: 200px; }';
    const result = parseCssRules(css, 'test.css');
    expect(result).toHaveLength(1);
    expect(result[0].selector).toBe('.card');
    expect(result[0].declarations).toHaveLength(2);
  });

  it('skips @-rules', () => {
    const css = '@import url("test.css"); .card { color: red; }';
    const result = parseCssRules(css, 'test.css');
    expect(result).toHaveLength(1);
  });
});

describe('parseCssBlock', () => {
  it('parses declaration block', () => {
    const result = parseCssBlock('color: red; width: 100px');
    expect(result).toEqual({ color: 'red', width: '100px' });
  });

  it('returns empty object for empty input', () => {
    expect(parseCssBlock('')).toEqual({});
  });
});

describe('parseCssSelector', () => {
  it('parses full CSS rule', () => {
    const result = parseCssSelector('.card { color: red; }');
    expect(result).toEqual({ selector: '.card', declarations: { color: 'red' } });
  });

  it('parses declaration-only input', () => {
    const result = parseCssSelector('color: red; width: 100px');
    expect(result).toEqual({ selector: '', declarations: { color: 'red', width: '100px' } });
  });
});
