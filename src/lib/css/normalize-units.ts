const UNIT_REGEX = /^(-?\d*\.?\d+)(px|rem|em|vh|vw|%|pt|cm|mm|in|pc|q)?$/i;
const ZERO_REGEX = /^0(px|rem|em|vh|vw|%|pt|cm|mm|in|pc|q)?$/i;

export interface UnitValue {
  value: number;
  unit: string;
}

export function parseUnitValue(input: string): UnitValue | null {
  const trimmed = input.trim().toLowerCase();
  const match = trimmed.match(UNIT_REGEX);
  if (!match) return null;
  return {
    value: parseFloat(match[1]),
    unit: (match[2] || '').toLowerCase(),
  };
}

export function normalizeUnit(input: string): string {
  const trimmed = input.trim().toLowerCase();

  if (ZERO_REGEX.test(trimmed)) {
    return '0';
  }

  const parsed = parseUnitValue(trimmed);
  if (!parsed) return trimmed;

  if (parsed.value === 0) {
    return '0';
  }

  if (parsed.unit) {
    return `${parsed.value}${parsed.unit}`;
  }

  return `${parsed.value}`;
}

export function unitsAreEquivalent(
  a: string,
  b: string,
  context?: { rootFontSize?: number; elementFontSize?: number },
): boolean {
  const parsedA = parseUnitValue(a);
  const parsedB = parseUnitValue(b);

  if (!parsedA || !parsedB) return false;

  if (parsedA.unit === parsedB.unit) {
    return parsedA.value === parsedB.value;
  }

  if (parsedA.value === 0 && parsedB.value === 0) return true;

  const pixelsA = toPixels(parsedA, context);
  const pixelsB = toPixels(parsedB, context);

  if (pixelsA === null || pixelsB === null) return false;

  return Math.abs(pixelsA - pixelsB) < 0.5;
}

function toPixels(
  value: UnitValue,
  context?: { rootFontSize?: number; elementFontSize?: number },
): number | null {
  const defaultRoot = 16;

  switch (value.unit) {
    case 'px':
    case '':
      return value.value;
    case 'rem':
      return value.value * (context?.rootFontSize ?? defaultRoot);
    case 'em':
      return value.value * (context?.elementFontSize ?? context?.rootFontSize ?? defaultRoot);
    case 'pt':
      return value.value * 1.33333;
    case 'cm':
      return value.value * 37.795;
    case 'mm':
      return value.value * 3.7795;
    case 'in':
      return value.value * 96;
    case 'pc':
      return value.value * 16;
    case 'q':
      return value.value * 0.9449;
    case 'vh':
    case 'vw':
    case '%':
      return null;
    default:
      return null;
  }
}
