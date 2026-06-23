const SHORTHAND_EXPANSIONS: Record<string, (property: string, value: string) => Record<string, string>> = {
  margin: expandMarginPadding,
  padding: expandMarginPadding,
  border: expandBorder,
  'border-top': expandBorderSide,
  'border-right': expandBorderSide,
  'border-bottom': expandBorderSide,
  'border-left': expandBorderSide,
  'border-width': expandBorderSideValue,
  'border-style': expandBorderSideValue,
  'border-color': expandBorderSideValue,
  'border-radius': expandBorderRadius,
  'background': expandBackground,
  'font': expandFont,
  'overflow': expandOverflow,
  'gap': expandGap,
};

function parseFourValues(value: string): [string, string, string, string] {
  const parts = value.trim().split(/\s+/);
  switch (parts.length) {
    case 1:
      return [parts[0], parts[0], parts[0], parts[0]];
    case 2:
      return [parts[0], parts[1], parts[0], parts[1]];
    case 3:
      return [parts[0], parts[1], parts[2], parts[1]];
    case 4:
      return [parts[0], parts[1], parts[2], parts[3]];
    default:
      return [parts[0] || '0', parts[1] || '0', parts[2] || '0', parts[3] || '0'];
  }
}

const SHORTHAND_PREFIX: Record<string, string> = {
  margin: 'margin',
  padding: 'padding',
};

function expandMarginPadding(property: string, value: string): Record<string, string> {
  const prefix = SHORTHAND_PREFIX[property] || property;
  const [top, right, bottom, left] = parseFourValues(value);
  return {
    [`${prefix}-top`]: top,
    [`${prefix}-right`]: right,
    [`${prefix}-bottom`]: bottom,
    [`${prefix}-left`]: left,
  };
}

function expandBorderRadius(_property: string, value: string): Record<string, string> {
  const parts = value.trim().split(/\s+/);
  if (parts.length <= 2) {
    return { 'border-radius': value };
  }
  const [tl, tr, br, bl] = parseFourValues(value);
  return {
    'border-top-left-radius': tl,
    'border-top-right-radius': tr,
    'border-bottom-right-radius': br,
    'border-bottom-left-radius': bl,
  };
}

function expandBorder(_property: string, value: string): Record<string, string> {
  const parts = value.trim().split(/\s+/);
  const result: Record<string, string> = {};
  let width: string | undefined;
  let style: string | undefined;
  let color: string | undefined;

  for (const part of parts) {
    if (/^\d/.test(part) || part === 'thin' || part === 'medium' || part === 'thick') {
      width = part;
    } else if (
      part === 'none' || part === 'hidden' || part === 'dotted' || part === 'dashed' ||
      part === 'solid' || part === 'double' || part === 'groove' || part === 'ridge' ||
      part === 'inset' || part === 'outset'
    ) {
      style = part;
    } else {
      color = part;
    }
  }

  if (width) {
    result['border-top-width'] = width;
    result['border-right-width'] = width;
    result['border-bottom-width'] = width;
    result['border-left-width'] = width;
  }
  if (style) {
    result['border-top-style'] = style;
    result['border-right-style'] = style;
    result['border-bottom-style'] = style;
    result['border-left-style'] = style;
  }
  if (color) {
    result['border-top-color'] = color;
    result['border-right-color'] = color;
    result['border-bottom-color'] = color;
    result['border-left-color'] = color;
  }
  return result;
}

function expandBorderSide(_property: string, value: string): Record<string, string> {
  return expandBorder('border', value);
}

function expandBorderSideValue(_property: string, value: string): Record<string, string> {
  const [top, right, bottom, left] = parseFourValues(value);
  return {
    ['top']: top,
    ['right']: right,
    ['bottom']: bottom,
    ['left']: left,
  };
}

function expandBackground(_property: string, value: string): Record<string, string> {
  return { 'background': value };
}

function expandFont(_property: string, value: string): Record<string, string> {
  return { 'font': value };
}

function expandOverflow(_property: string, value: string): Record<string, string> {
  const parts = value.trim().split(/\s+/);
  return {
    'overflow-x': parts[0] || 'visible',
    'overflow-y': parts[1] || parts[0] || 'visible',
  };
}

function expandGap(_property: string, value: string): Record<string, string> {
  const parts = value.trim().split(/\s+/);
  return {
    'row-gap': parts[0] || 'normal',
    'column-gap': parts[1] || parts[0] || 'normal',
  };
}

export function expandShorthand(property: string, value: string): Record<string, string> | null {
  const expander = SHORTHAND_EXPANSIONS[property];
  if (expander) {
    return expander(property, value);
  }
  return null;
}

export function isLonghand(property: string): boolean {
  return !SHORTHAND_EXPANSIONS[property];
}
