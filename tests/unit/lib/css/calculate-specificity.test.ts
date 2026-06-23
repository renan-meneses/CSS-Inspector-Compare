import { describe, it, expect } from 'vitest';
import { calculateSpecificity } from '../../../../src/lib/css/calculate-specificity';

describe('calculateSpecificity', () => {
  it('calculates tag selector specificity', () => {
    expect(calculateSpecificity('div')).toEqual([0, 0, 1]);
    expect(calculateSpecificity('span')).toEqual([0, 0, 1]);
  });

  it('calculates class selector specificity', () => {
    expect(calculateSpecificity('.card')).toEqual([0, 1, 0]);
    expect(calculateSpecificity('.card.highlight')).toEqual([0, 2, 0]);
  });

  it('calculates id selector specificity', () => {
    expect(calculateSpecificity('#header')).toEqual([1, 0, 0]);
  });

  it('calculates combined selector specificity', () => {
    expect(calculateSpecificity('div.card#main')).toEqual([1, 1, 1]);
  });

  it('calculates attribute selector specificity (same as class)', () => {
    expect(calculateSpecificity('[data-testid]')).toEqual([0, 1, 0]);
    expect(calculateSpecificity('[type="text"]')).toEqual([0, 1, 0]);
  });

  it('calculates descendant selector specificity', () => {
    expect(calculateSpecificity('div .card')).toEqual([0, 1, 1]);
  });

  it('calculates pseudo-class specificity', () => {
    const result = calculateSpecificity('.card:hover');
    expect(result).toEqual([0, 2, 0]);
  });

  it('calculates pseudo-element specificity', () => {
    expect(calculateSpecificity('.card::before')).toEqual([0, 1, 1]);
  });
});
