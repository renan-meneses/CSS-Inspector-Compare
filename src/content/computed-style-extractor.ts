import { DEFAULT_INSPECTED_PROPERTIES } from '../types/css';

export interface ComputedStyleExtractorOptions {
  properties?: readonly string[];
  includePseudoElements?: boolean;
  includeInherited?: boolean;
}

export function extractComputedStyles(
  element: Element,
  options?: ComputedStyleExtractorOptions,
): {
  computedStyles: Record<string, string>;
  pseudoElements?: {
    before?: Record<string, string>;
    after?: Record<string, string>;
  };
} {
  const properties = options?.properties || DEFAULT_INSPECTED_PROPERTIES;
  const computedStyles: Record<string, string> = {};
  const style = getComputedStyle(element);

  for (const prop of properties) {
    try {
      const value = style.getPropertyValue(prop);
      if (value !== '' || options?.includeInherited) {
        computedStyles[prop] = value;
      }
    } catch {
    }
  }

  const result: {
    computedStyles: Record<string, string>;
    pseudoElements?: { before?: Record<string, string>; after?: Record<string, string> };
  } = { computedStyles };

  if (options?.includePseudoElements) {
    const pseudoStyles: { before?: Record<string, string>; after?: Record<string, string> } = {};

    try {
      const beforeStyle = getComputedStyle(element, '::before');
      const beforeStyles: Record<string, string> = {};
      for (const prop of properties) {
        try {
          const value = beforeStyle.getPropertyValue(prop);
          if (value) beforeStyles[prop] = value;
        } catch {}
      }
      if (Object.keys(beforeStyles).length > 0) pseudoStyles.before = beforeStyles;
    } catch {}

    try {
      const afterStyle = getComputedStyle(element, '::after');
      const afterStyles: Record<string, string> = {};
      for (const prop of properties) {
        try {
          const value = afterStyle.getPropertyValue(prop);
          if (value) afterStyles[prop] = value;
        } catch {}
      }
      if (Object.keys(afterStyles).length > 0) pseudoStyles.after = afterStyles;
    } catch {}

    if (Object.keys(pseudoStyles).length > 0) {
      result.pseudoElements = pseudoStyles;
    }
  }

  return result;
}
