import type { DeclaredCssRule } from '../types/analysis';
import { calculateSpecificity } from '../lib/css/calculate-specificity';

export function extractDeclaredRules(
  element: Element,
): DeclaredCssRule[] {
  const rules: DeclaredCssRule[] = [];

  const inlineStyles = extractInlineStyles(element);
  if (inlineStyles.declarations.length > 0) {
    const importantProps = inlineStyles.declarations
      .filter((d) => d.important)
      .map((d) => d.property);

    const declarations: Record<string, string> = {};
    for (const dec of inlineStyles.declarations) {
      declarations[dec.property] = dec.value;
    }

    rules.push({
      selector: `${element.tagName.toLowerCase()}[style]`,
      declarations,
      source: 'inline',
      line: undefined,
      column: undefined,
      specificity: [1, 0, 0],
      importantProperties: importantProps,
      matched: true,
    });
  }

  const stylesheetRules = extractStylesheetRules(element);
  rules.push(...stylesheetRules);

  return rules;
}

function extractInlineStyles(element: Element): { declarations: Array<{ property: string; value: string; important: boolean }> } {
  const styleAttr = element.getAttribute('style');
  if (!styleAttr) return { declarations: [] };

  const declarations: Array<{ property: string; value: string; important: boolean }> = [];
  const parts = styleAttr.split(';');

  for (const part of parts) {
    const colonIndex = part.indexOf(':');
    if (colonIndex === -1) continue;

    const property = part.slice(0, colonIndex).trim();
    const value = part.slice(colonIndex + 1).trim();
    if (!property || !value) continue;

    const important = value.endsWith('!important');
    declarations.push({
      property,
      value: important ? value.replace(/\s*!important\s*$/, '').trim() : value,
      important,
    });
  }

  return { declarations };
}

function extractStylesheetRules(element: Element): DeclaredCssRule[] {
  const rules: DeclaredCssRule[] = [];
  const tagName = element.tagName.toLowerCase();
  const classList = Array.from(element.classList);
  const elementId = element.id;

  for (let i = 0; i < document.styleSheets.length; i++) {
    const sheet = document.styleSheets[i];
    try {
      const cssRules = sheet.cssRules || sheet.rules;
      if (!cssRules) continue;

      const href = getStylesheetHref(sheet);

      for (let j = 0; j < cssRules.length; j++) {
        const rule = cssRules[j];
        const extracted = processCssRule(rule, element, tagName, classList, elementId, href);
        if (extracted) {
          rules.push(extracted);
        }
      }
    } catch {
      rules.push({
        selector: '(inaccessible stylesheet)',
        declarations: {},
        source: getStylesheetHref(sheet) || 'cross-origin',
        specificity: [0, 0, 0],
        importantProperties: [],
        matched: false,
      });
    }
  }

  return rules;
}

function getStylesheetHref(sheet: CSSStyleSheet): string {
  try {
    return sheet.href || 'inline-style';
  } catch {
    return 'unknown';
  }
}

function processCssRule(
  rule: CSSRule,
  _element: Element,
  tagName: string,
  classList: string[],
  elementId: string,
  href: string,
): DeclaredCssRule | null {
  if (rule.type === CSSRule.MEDIA_RULE) {
    const mediaRule = rule as CSSMediaRule;
    const mediaText = mediaRule.media.mediaText;
    for (let k = 0; k < mediaRule.cssRules.length; k++) {
      const innerRule = mediaRule.cssRules[k];
      if (innerRule.type === CSSRule.STYLE_RULE) {
        const styleRule = innerRule as CSSStyleRule;
        if (matchesSelector(styleRule.selectorText, tagName, classList, elementId)) {
          const declarations: Record<string, string> = {};
          for (let d = 0; d < styleRule.style.length; d++) {
            const prop = styleRule.style[d];
            declarations[prop] = styleRule.style.getPropertyValue(prop);
          }
          const importantProps: string[] = [];
          for (let d = 0; d < styleRule.style.length; d++) {
            const prop = styleRule.style[d];
            if (styleRule.style.getPropertyPriority(prop) === 'important') {
              importantProps.push(prop);
            }
          }
          return {
            selector: styleRule.selectorText,
            declarations,
            source: href,
            specificity: calculateSpecificity(styleRule.selectorText),
            importantProperties: importantProps,
            mediaQuery: mediaText,
            matched: true,
          };
        }
      }
    }
    return null;
  }

  if (rule.type === CSSRule.STYLE_RULE) {
    const styleRule = rule as CSSStyleRule;
    if (matchesSelector(styleRule.selectorText, tagName, classList, elementId)) {
      const declarations: Record<string, string> = {};
      for (let d = 0; d < styleRule.style.length; d++) {
        const prop = styleRule.style[d];
        declarations[prop] = styleRule.style.getPropertyValue(prop);
      }
      const importantProps: string[] = [];
      for (let d = 0; d < styleRule.style.length; d++) {
        const prop = styleRule.style[d];
        if (styleRule.style.getPropertyPriority(prop) === 'important') {
          importantProps.push(prop);
        }
      }
      return {
        selector: styleRule.selectorText,
        declarations,
        source: href,
        specificity: calculateSpecificity(styleRule.selectorText),
        importantProperties: importantProps,
        matched: true,
      };
    }
  }

  return null;
}

function matchesSelector(
  selectorText: string,
  tagName: string,
  classList: string[],
  elementId: string,
): boolean {
  try {
    const matchElement = document.createElement(tagName);
    if (elementId) matchElement.id = elementId;
    for (const cls of classList) {
      matchElement.classList.add(cls);
    }
    return matchElement.matches(selectorText);
  } catch {
    return false;
  }
}
