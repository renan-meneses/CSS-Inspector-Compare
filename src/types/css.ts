export interface CssDeclaration {
  property: string;
  value: string;
  important: boolean;
  line?: number;
  column?: number;
}

export interface CssRule {
  selector: string;
  declarations: CssDeclaration[];
  source: string;
  line?: number;
  column?: number;
  mediaQuery?: string;
  supportsCondition?: string;
  layer?: string;
}

export interface CssStylesheet {
  href: string | null;
  rules: CssRule[];
  accessible: boolean;
  error?: string;
}

export interface NormalizedCssValue {
  raw: string;
  normalized: string;
  type: 'color' | 'length' | 'number' | 'keyword' | 'string' | 'custom-property' | 'function' | 'unknown';
  unit?: string;
}

export interface CssSpecificity {
  id: number;
  class: number;
  tag: number;
}

export const DEFAULT_INSPECTED_PROPERTIES = [
  'display',
  'position',
  'top',
  'right',
  'bottom',
  'left',
  'z-index',
  'width',
  'height',
  'min-width',
  'max-width',
  'min-height',
  'max-height',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'gap',
  'row-gap',
  'column-gap',
  'color',
  'background-color',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'border-top-style',
  'border-right-style',
  'border-bottom-style',
  'border-left-style',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'border-radius',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'line-height',
  'letter-spacing',
  'text-align',
  'text-transform',
  'text-decoration',
  'opacity',
  'visibility',
  'overflow',
  'overflow-x',
  'overflow-y',
  'flex-direction',
  'flex-wrap',
  'justify-content',
  'align-items',
  'align-content',
  'grid-template-columns',
  'grid-template-rows',
  'box-shadow',
  'transform',
  'cursor',
] as const;

export type InspectedProperty = typeof DEFAULT_INSPECTED_PROPERTIES[number];
