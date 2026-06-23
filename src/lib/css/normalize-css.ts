import { normalizeColor, colorsAreEquivalent } from './normalize-colors';
import { normalizeUnit, unitsAreEquivalent } from './normalize-units';

const FONT_WEIGHT_MAP: Record<string, string> = {
  'normal': '400',
  'bold': '700',
  'bolder': '400',
  'lighter': '100',
  '100': '100',
  '200': '200',
  '300': '300',
  '400': '400',
  '500': '500',
  '600': '600',
  '700': '700',
  '800': '800',
  '900': '900',
};

const FONT_WEIGHT_NUMBERS: Record<string, string> = {};
for (const [key, val] of Object.entries(FONT_WEIGHT_MAP)) {
  FONT_WEIGHT_NUMBERS[key] = val;
  FONT_WEIGHT_NUMBERS[val] = val;
}

const BROWSER_DEFAULTS: Record<string, string> = {
  'display': 'inline',
  'position': 'static',
  'width': 'auto',
  'height': 'auto',
  'min-width': 'auto',
  'max-width': 'none',
  'min-height': 'auto',
  'max-height': 'none',
  'margin-top': '0',
  'margin-right': '0',
  'margin-bottom': '0',
  'margin-left': '0',
  'padding-top': '0',
  'padding-right': '0',
  'padding-bottom': '0',
  'padding-left': '0',
  'color': 'rgb(0, 0, 0)',
  'background-color': 'rgba(0, 0, 0, 0)',
  'opacity': '1',
  'visibility': 'visible',
  'font-weight': '400',
  'font-style': 'normal',
  'text-decoration': 'none',
  'text-transform': 'none',
  'line-height': 'normal',
  'letter-spacing': 'normal',
  'border-top-width': '0',
  'border-right-width': '0',
  'border-bottom-width': '0',
  'border-left-width': '0',
  'gap': 'normal',
  'row-gap': 'normal',
  'column-gap': 'normal',
  'flex-direction': 'row',
  'flex-wrap': 'nowrap',
  'justify-content': 'normal',
  'align-items': 'normal',
  'align-content': 'normal',
  'overflow': 'visible',
  'overflow-x': 'visible',
  'overflow-y': 'visible',
  'z-index': 'auto',
  'cursor': 'auto',
  'box-shadow': 'none',
  'transform': 'none',
  'border-radius': '0',
};

const NONE_VALUES = new Set(['none', '0', '0px', 'transparent', 'rgba(0, 0, 0, 0)']);

export function normalizeCssValue(property: string, value: string): string {
  let result = value.trim();

  if (property === 'font-weight') {
    const mapped = FONT_WEIGHT_NUMBERS[result.toLowerCase()];
    if (mapped) return mapped;
  }

  if (
    property === 'color' ||
    property === 'background-color' ||
    property.endsWith('-color')
  ) {
    return normalizeColor(result);
  }

  if (
    property === 'width' || property === 'height' ||
    property === 'min-width' || property === 'min-height' ||
    property === 'max-width' || property === 'max-height' ||
    property === 'margin' || property === 'padding' ||
    property.startsWith('margin-') || property.startsWith('padding-') ||
    property.startsWith('border-') || property === 'gap' ||
    property === 'row-gap' || property === 'column-gap' ||
    property === 'font-size' || property === 'letter-spacing' ||
    property === 'border-radius'
  ) {
    return normalizeUnit(result);
  }

  return result.toLowerCase();
}

export function valuesAreEquivalent(
  property: string,
  valueA: string,
  valueB: string,
  context?: { rootFontSize?: number; elementFontSize?: number },
): boolean {
  const normA = normalizeCssValue(property, valueA);
  const normB = normalizeCssValue(property, valueB);

  if (normA === normB) return true;

  if (
    property === 'color' || property === 'background-color' ||
    property.endsWith('-color')
  ) {
    if (colorsAreEquivalent(valueA, valueB)) return true;
  }

  if (
    property === 'width' || property === 'height' ||
    property === 'min-width' || property === 'min-height' ||
    property === 'max-width' || property === 'max-height' ||
    property === 'margin' || property === 'padding' ||
    property.startsWith('margin-') || property.startsWith('padding-') ||
    property.startsWith('border-') || property === 'gap' ||
    property === 'row-gap' || property === 'column-gap' ||
    property === 'font-size' || property === 'letter-spacing' ||
    property === 'border-radius'
  ) {
    if (unitsAreEquivalent(valueA, valueB, context)) return true;
  }

  if (normA === '0' && normB === 'none') return true;
  if (normA === 'none' && normB === '0') return true;

  return false;
}

export function isDefaultValue(property: string, value: string): boolean {
  const normalized = normalizeCssValue(property, value);
  const defaultValue = BROWSER_DEFAULTS[property];
  if (defaultValue && normalized === normalizeCssValue(property, defaultValue)) {
    return true;
  }
  return NONE_VALUES.has(normalized);
}

export function normalizeCssDeclaration(declaration: string): { property: string; value: string } | null {
  const colonIndex = declaration.indexOf(':');
  if (colonIndex === -1) return null;
  const property = declaration.slice(0, colonIndex).trim();
  const value = declaration.slice(colonIndex + 1).trim().replace(/;$/, '');
  if (!property || !value) return null;
  return { property, value };
}
