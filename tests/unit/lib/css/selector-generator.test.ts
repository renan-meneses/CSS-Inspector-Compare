import { describe, it, expect, vi } from 'vitest';

vi.stubGlobal('CSS', {
  escape: (s: string) => s,
});

/**
 * @vitest-environment jsdom
 */

import { generateStableSelector, generateXPath } from '../../../../src/content/selector-generator';

describe('generateStableSelector', () => {
  it('uses id when available', () => {
    const el = document.createElement('div');
    el.id = 'test-id';
    expect(generateStableSelector(el)).toBe('#test-id');
  });

  it('uses data-testid when available', () => {
    const el = document.createElement('button');
    el.setAttribute('data-testid', 'submit-btn');
    const selector = generateStableSelector(el);
    expect(selector).toContain('data-testid');
  });

  it('uses class-based selector', () => {
    const el = document.createElement('div');
    el.classList.add('card', 'highlight');
    const selector = generateStableSelector(el);
    expect(selector).toContain('.card');
  });
});

describe('generateXPath', () => {
  it('generates an XPath for an element', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const xpath = generateXPath(el);
    expect(xpath).toContain('html');
    expect(xpath).toContain('body');
    expect(xpath).toContain('div');
    document.body.removeChild(el);
  });
});
