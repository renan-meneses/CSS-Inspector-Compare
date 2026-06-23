import { z } from 'zod';

const BoundingBoxSchema = z.object({
  x: z.number(),
  y: z.number(),
  top: z.number(),
  right: z.number(),
  bottom: z.number(),
  left: z.number(),
  width: z.number(),
  height: z.number(),
});

const DeclaredCssRuleSchema = z.object({
  selector: z.string(),
  declarations: z.record(z.string(), z.string()),
  source: z.string(),
  line: z.number().int().optional(),
  column: z.number().int().optional(),
  specificity: z.tuple([z.number(), z.number(), z.number()]),
  importantProperties: z.array(z.string()),
  mediaQuery: z.string().optional(),
  supportsCondition: z.string().optional(),
  matched: z.boolean(),
});

export const InspectedElementSchema = z.object({
  id: z.string(),
  tagName: z.string(),
  textPreview: z.string().max(200),
  selector: z.string(),
  xpath: z.string().optional(),
  classes: z.array(z.string()),
  attributes: z.record(z.string(), z.string()),
  boundingBox: BoundingBoxSchema.nullable(),
  isVisible: z.boolean(),
  isInViewport: z.boolean(),
  computedStyles: z.record(z.string(), z.string()),
  declaredRules: z.array(DeclaredCssRuleSchema),
  inlineStyles: z.record(z.string(), z.string()),
  pseudoElements: z.object({
    before: z.record(z.string(), z.string()).optional(),
    after: z.record(z.string(), z.string()).optional(),
  }).optional(),
});

export const CssClassInspectionSchema = z.object({
  className: z.string(),
  elementCount: z.number().int().nonnegative(),
  visibleElementCount: z.number().int().nonnegative(),
  sampleElements: z.array(InspectedElementSchema).max(10),
  commonComputedStyles: z.record(z.string(), z.string()),
  conflictingComputedStyles: z.record(
    z.string(),
    z.array(z.object({
      value: z.string(),
      elementIds: z.array(z.string()),
    }))
  ),
  declaredRules: z.array(DeclaredCssRuleSchema),
  sourceFiles: z.array(z.string()),
  expectedCss: z.record(z.string(), z.string()).optional(),
  comparison: z.any().optional(),
});

export const PageAnalysisSchema = z.object({
  id: z.string(),
  pageUrl: z.string(),
  pageTitle: z.string(),
  origin: z.string(),
  analyzedAt: z.string(),
  duration: z.number().nonnegative(),
  viewport: z.object({
    width: z.number(),
    height: z.number(),
    devicePixelRatio: z.number(),
  }),
  elementCount: z.number().int().nonnegative(),
  classCount: z.number().int().nonnegative(),
  classes: z.array(CssClassInspectionSchema),
  summary: z.any(),
  limitations: z.array(z.string()),
});
