import type { CssDeclaration, CssRule, CssStylesheet } from '../../types/css';

const COMMENT_REGEX = /\/\*[\s\S]*?\*\//g;
const DECLARATION_REGEX = /([\w-]+)\s*:\s*([^;]+);?/g;
const RULE_REGEX = /([^{]+)\{([^}]+)\}/g;

export function parseCssDeclarations(cssText: string): CssDeclaration[] {
  const declarations: CssDeclaration[] = [];
  const cleaned = cssText.replace(COMMENT_REGEX, '');
  let match: RegExpExecArray | null;

  while ((match = DECLARATION_REGEX.exec(cleaned)) !== null) {
    const property = match[1].trim();
    const value = match[2].trim();
    const important = value.endsWith('!important');
    declarations.push({
      property,
      value: important ? value.replace(/\s*!important\s*$/, '').trim() : value,
      important,
    });
  }

  return declarations;
}

export function parseCssRules(cssText: string, source: string): CssRule[] {
  const rules: CssRule[] = [];
  let cleaned = cssText.replace(COMMENT_REGEX, '');
  cleaned = cleaned.replace(/@[^{]+;/g, '');
  let match: RegExpExecArray | null;

  while ((match = RULE_REGEX.exec(cleaned)) !== null) {
    const selector = match[1].trim();
    const body = match[2].trim();
    if (selector.startsWith('@')) continue;

    const declarations = parseCssDeclarations(body);
    if (declarations.length > 0) {
      rules.push({
        selector,
        declarations,
        source,
      });
    }
  }

  return rules;
}

export function parseStylesheet(
  cssText: string,
  href: string | null,
): CssStylesheet {
  const rules = parseCssRules(cssText, href || 'inline');

  return {
    href,
    rules,
    accessible: true,
  };
}

export function parseCssBlock(cssBlock: string): Record<string, string> {
  const cleaned = cssBlock.replace(COMMENT_REGEX, '');
  const result: Record<string, string> = {};

  const lines = cleaned.split(';');
  for (const line of lines) {
    const colonIndex = line.indexOf(':');
    if (colonIndex !== -1) {
      const property = line.slice(0, colonIndex).trim();
      const value = line.slice(colonIndex + 1).trim();
      if (property && value) {
        result[property] = value;
      }
    }
  }

  return result;
}

export function parseCssSelector(cssText: string): { selector: string; declarations: Record<string, string> } | null {
  const cleaned = cssText.replace(COMMENT_REGEX, '');
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');

  if (firstBrace !== -1 && lastBrace !== -1 && firstBrace < lastBrace) {
    const selector = cleaned.slice(0, firstBrace).trim();
    const body = cleaned.slice(firstBrace + 1, lastBrace).trim();
    if (selector && !selector.startsWith('@')) {
      const declarations = parseCssBlock(body);
      return { selector, declarations };
    }
  }

  const declarations = parseCssBlock(cleaned);
  if (Object.keys(declarations).length > 0) {
    return { selector: '', declarations };
  }

  return null;
}
