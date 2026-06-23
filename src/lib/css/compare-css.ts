import type {
  CssComparisonResult,
  CssPropertyComparison,
  ComparisonStatus,
  ComparisonSummary,
  CssClassInspection,
  DeclaredCssRule,
} from '../../types/analysis';
import { normalizeCssValue, valuesAreEquivalent } from './normalize-css';
import { isPropertyApplicable, getNotApplicableReason } from './property-applicability';

export function compareExpectedWithActual(
  expectedCss: Record<string, string>,
  actualComputed: Record<string, string>,
  declaredRules: DeclaredCssRule[],
  options?: {
    strictMode?: boolean;
    computedDisplay?: string;
    computedPosition?: string;
    rootFontSize?: number;
    elementFontSize?: number;
  },
): CssComparisonResult {
  const properties: CssPropertyComparison[] = [];
  const allProperties = new Set([
    ...Object.keys(expectedCss),
    ...(options?.strictMode ? Object.keys(actualComputed) : []),
  ]);

  let matches = 0;
  let equivalents = 0;
  let mismatches = 0;
  let missing = 0;
  let unexpected = 0;
  let overridden = 0;
  let notApplicable = 0;
  let unavailable = 0;

  for (const property of allProperties) {
    const expected = expectedCss[property] ?? null;
    const actual = actualComputed[property] ?? null;

    const comparison = compareProperty(
      property,
      expected,
      actual,
      declaredRules,
      options,
    );

    properties.push(comparison);

    switch (comparison.status) {
      case 'match': matches++; break;
      case 'equivalent': equivalents++; break;
      case 'mismatch': mismatches++; break;
      case 'missing': missing++; break;
      case 'unexpected': unexpected++; break;
      case 'overridden': overridden++; break;
      case 'not-applicable': notApplicable++; break;
      case 'unavailable': unavailable++; break;
    }
  }

  const totalExpected = Object.keys(expectedCss).length;
  const relevantExpected = totalExpected - notApplicable - unavailable;
  const correctCount = matches + equivalents;
  const compliancePercentage = relevantExpected > 0
    ? Math.round((correctCount / relevantExpected) * 100)
    : 100;

  const summary: ComparisonSummary = {
    totalExpected,
    totalActual: Object.keys(actualComputed).length,
    matches,
    equivalents,
    mismatches,
    missing,
    overridden,
    unexpected,
    notApplicable,
    unavailable,
    compliancePercentage,
  };

  return {
    properties,
    summary,
    analyzedAt: new Date().toISOString(),
  };
}

function compareProperty(
  property: string,
  expected: string | null,
  actual: string | null,
  declaredRules: DeclaredCssRule[],
  options?: {
    strictMode?: boolean;
    computedDisplay?: string;
    computedPosition?: string;
    rootFontSize?: number;
    elementFontSize?: number;
  },
): CssPropertyComparison {
  const display = options?.computedDisplay || 'block';
  const position = options?.computedPosition || 'static';

  if (expected && actual) {
    const applicable = isPropertyApplicable(property, display, position);
    if (!applicable) {
      const reason = getNotApplicableReason(property, display, position);
      const matchingRule = findDeclaringRule(property, declaredRules);
      return {
        property,
        expected,
        actual,
        status: 'not-applicable',
        explanation: reason || `Property "${property}" does not apply to this element.`,
        source: matchingRule ? ruleToSource(matchingRule) : undefined,
      };
    }

    if (valuesAreEquivalent(property, expected, actual, options)) {
      const normExpected = normalizeCssValue(property, expected);
      const normActual = normalizeCssValue(property, actual);
      if (normExpected === normActual) {
        const matchingRule = findDeclaringRule(property, declaredRules);
        return {
          property,
          expected,
          actual,
          status: 'match',
          explanation: `Values are equal: ${expected}.`,
          source: matchingRule ? ruleToSource(matchingRule) : undefined,
        };
      } else {
        const matchingRule = findDeclaringRule(property, declaredRules);
        return {
          property,
          expected,
          actual,
          status: 'equivalent',
          explanation: `The expected value "${expected}" is equivalent to the computed value "${actual}".`,
          source: matchingRule ? ruleToSource(matchingRule) : undefined,
        };
      }
    }

    const overriddenRule = findOverridingRule(property, declaredRules);
    if (overriddenRule) {
      return {
        property,
        expected,
        actual,
        status: 'overridden',
        explanation: `Expected "${expected}", but computed "${actual}". This declaration is overridden by "${overriddenRule.selector}" (specificity: ${overriddenRule.specificity.join(',')}).`,
        overriddenBy: {
          selector: overriddenRule.selector,
          specificity: overriddenRule.specificity,
          stylesheet: overriddenRule.source,
        },
      };
    }

    return {
      property,
      expected,
      actual,
      status: 'mismatch',
      explanation: generateMismatchExplanation(property, expected, actual, declaredRules),
      source: findDeclaringRule(property, declaredRules) ? ruleToSource(findDeclaringRule(property, declaredRules)!) : undefined,
    };
  }

  if (expected && !actual) {
    return {
      property,
      expected,
      actual: null,
      status: 'missing',
      explanation: `Expected "${expected}", but no computed value was found for "${property}".`,
    };
  }

  if (!expected && actual && options?.strictMode) {
    return {
      property,
      expected: null,
      actual,
      status: 'unexpected',
      explanation: `Unexpected property "${property}" with value "${actual}" was not defined in the expected CSS.`,
    };
  }

  return {
    property,
    expected: expected || null,
    actual: actual || null,
    status: 'unavailable',
    explanation: `Could not determine comparison status for "${property}".`,
  };
}

function findDeclaringRule(property: string, rules: DeclaredCssRule[]): DeclaredCssRule | null {
  let best: DeclaredCssRule | null = null;

  for (const rule of rules) {
    if (rule.declarations[property] !== undefined && rule.matched) {
      if (!best) {
        best = rule;
      } else {
        const bestSpec = best.specificity[0] * 10000 + best.specificity[1] * 100 + best.specificity[2];
        const ruleSpec = rule.specificity[0] * 10000 + rule.specificity[1] * 100 + rule.specificity[2];
        if (ruleSpec > bestSpec || (ruleSpec === bestSpec && rule.importantProperties.includes(property))) {
          best = rule;
        }
      }
    }
  }

  return best;
}

function findOverridingRule(property: string, rules: DeclaredCssRule[]): DeclaredCssRule | null {
  const matchedRules = rules.filter((r) => r.declarations[property] !== undefined && r.matched);
  const unmatchedRules = rules.filter((r) => r.declarations[property] !== undefined && !r.matched);

  if (matchedRules.length === 0 || unmatchedRules.length === 0) return null;

  const bestMatched = matchedRules.sort(sortBySpecificityDesc)[0];
  const bestUnmatched = unmatchedRules.sort(sortBySpecificityDesc)[0];

  const matchedSpec = specificityValue(bestMatched.specificity);
  const unmatchedSpec = specificityValue(bestUnmatched.specificity);

  if (unmatchedSpec > matchedSpec) return null;
  if (matchedSpec > unmatchedSpec) {
    return bestUnmatched;
  }

  return null;
}

function sortBySpecificityDesc(a: DeclaredCssRule, b: DeclaredCssRule): number {
  return specificityValue(b.specificity) - specificityValue(a.specificity);
}

function specificityValue(spec: [number, number, number]): number {
  return spec[0] * 10000 + spec[1] * 100 + spec[2];
}

function generateMismatchExplanation(
  property: string,
  expected: string,
  actual: string,
  rules: DeclaredCssRule[],
): string {
  const declaringRule = findDeclaringRule(property, rules);

  if (declaringRule) {
    return `Expected "${property}: ${expected}", but the computed value is "${actual}". The declaration in "${declaringRule.selector}" (${declaringRule.source}) has specificity ${declaringRule.specificity.join(', ')}${declaringRule.importantProperties.includes(property) ? ' with !important' : ''}.`;
  }

  return `Expected "${property}: ${expected}", but the computed value is "${actual}". No matching declared rule was found in the accessible stylesheets.`;
}

function ruleToSource(rule: DeclaredCssRule): {
  selector: string;
  specificity: [number, number, number];
  stylesheet: string;
  line?: number;
  column?: number;
  important: boolean;
  mediaQuery?: string;
} {
  return {
    selector: rule.selector,
    specificity: rule.specificity,
    stylesheet: rule.source,
    line: rule.line,
    column: rule.column,
    important: rule.importantProperties.length > 0,
    mediaQuery: rule.mediaQuery,
  };
}
