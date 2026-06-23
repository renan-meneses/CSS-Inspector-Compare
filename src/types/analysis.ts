export interface InspectedElement {
  id: string;
  tagName: string;
  textPreview: string;
  selector: string;
  xpath?: string;
  classes: string[];
  attributes: Record<string, string>;
  boundingBox: {
    x: number;
    y: number;
    top: number;
    right: number;
    bottom: number;
    left: number;
    width: number;
    height: number;
  } | null;
  isVisible: boolean;
  isInViewport: boolean;
  computedStyles: Record<string, string>;
  declaredRules: DeclaredCssRule[];
  inlineStyles: Record<string, string>;
  pseudoElements?: {
    before?: Record<string, string>;
    after?: Record<string, string>;
  };
}

export interface DeclaredCssRule {
  selector: string;
  declarations: Record<string, string>;
  source: string;
  line?: number;
  column?: number;
  specificity: [number, number, number];
  importantProperties: string[];
  mediaQuery?: string;
  supportsCondition?: string;
  matched: boolean;
}

export interface CssClassInspection {
  className: string;
  elementCount: number;
  visibleElementCount: number;
  sampleElements: InspectedElement[];
  commonComputedStyles: Record<string, string>;
  conflictingComputedStyles: Record<
    string,
    Array<{
      value: string;
      elementIds: string[];
    }>
  >;
  declaredRules: DeclaredCssRule[];
  sourceFiles: string[];
  expectedCss?: Record<string, string>;
  comparison?: CssComparisonResult;
}

export interface CssComparisonResult {
  properties: CssPropertyComparison[];
  summary: ComparisonSummary;
  analyzedAt: string;
}

export interface CssPropertyComparison {
  property: string;
  expected: string | null;
  actual: string | null;
  status: ComparisonStatus;
  explanation: string;
  source?: {
    selector: string;
    specificity: [number, number, number];
    stylesheet: string;
    line?: number;
    column?: number;
    important: boolean;
    mediaQuery?: string;
  };
  overriddenBy?: {
    selector: string;
    specificity: [number, number, number];
    stylesheet: string;
  };
}

export interface ComparisonSummary {
  totalExpected: number;
  totalActual: number;
  matches: number;
  equivalents: number;
  mismatches: number;
  missing: number;
  overridden: number;
  unexpected: number;
  notApplicable: number;
  unavailable: number;
  compliancePercentage: number;
}

export type ComparisonStatus =
  | 'match'
  | 'equivalent'
  | 'mismatch'
  | 'missing'
  | 'unexpected'
  | 'overridden'
  | 'not-applicable'
  | 'unavailable';

export interface PageAnalysis {
  id: string;
  pageUrl: string;
  pageTitle: string;
  origin: string;
  analyzedAt: string;
  duration: number;
  viewport: {
    width: number;
    height: number;
    devicePixelRatio: number;
  };
  elementCount: number;
  classCount: number;
  classes: CssClassInspection[];
  summary: PageAnalysisSummary;
  limitations: string[];
}

export interface PageAnalysisSummary {
  totalElements: number;
  totalClasses: number;
  visibleElements: number;
  hiddenElements: number;
  conflictingClasses: number;
  classesWithExpectedCss: number;
  inaccessibleStylesheets: number;
  matchingProperties: number;
  equivalentProperties: number;
  mismatchingProperties: number;
  missingProperties: number;
  overriddenProperties: number;
  unexpectedProperties: number;
  analysisDuration: number;
}

export interface AnalysisProject {
  id: string;
  name: string;
  pageUrl: string;
  pageTitle: string;
  origin: string;
  createdAt: string;
  updatedAt: string;
  viewport: {
    width: number;
    height: number;
    devicePixelRatio: number;
  };
  classes: CssClassInspection[];
  expectedCssByClass: Record<string, string>;
  settingsSnapshot: Record<string, unknown>;
}
