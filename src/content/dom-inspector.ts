import type { InspectedElement } from '../types/analysis';
import { generateStableSelector, generateXPath } from './selector-generator';
import { extractDeclaredRules } from './declared-rule-extractor';
import { extractComputedStyles } from './computed-style-extractor';

export interface DOMInspectorOptions {
  maxElements: number;
  includeHidden: boolean;
  visibleOnly: boolean;
  includePseudoElements: boolean;
  includeInherited: boolean;
  properties: string[];
}

const DEFAULT_OPTIONS: DOMInspectorOptions = {
  maxElements: 500,
  includeHidden: false,
  visibleOnly: true,
  includePseudoElements: false,
  includeInherited: false,
  properties: [
    'display', 'position', 'width', 'height', 'min-width', 'min-height',
    'max-width', 'max-height', 'margin-top', 'margin-right', 'margin-bottom',
    'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'gap', 'color', 'background-color', 'border-radius', 'font-family', 'font-size',
    'font-weight', 'line-height', 'text-align', 'opacity', 'visibility',
    'flex-direction', 'flex-wrap', 'justify-content', 'align-items',
    'box-shadow', 'transform', 'cursor',
  ],
};

export class DOMInspector {
  private options: DOMInspectorOptions;
  private elementIdCounter = 0;

  constructor(options?: Partial<DOMInspectorOptions>) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  async inspect(): Promise<{
    elements: InspectedElement[];
    limitations: string[];
    duration: number;
  }> {
    const startTime = performance.now();
    const limitations: string[] = [];
    const elements: InspectedElement[] = [];

    const allElements = document.querySelectorAll('*');
    const totalElements = allElements.length;

    if (totalElements > this.options.maxElements) {
      limitations.push(`Page contains ${totalElements} elements. Limited inspection to ${this.options.maxElements} elements.`);
    }

    let inspected = 0;
    for (let i = 0; i < allElements.length && inspected < this.options.maxElements; i++) {
      const el = allElements[i] as HTMLElement;

      if (this.options.visibleOnly && !isElementVisible(el)) {
        continue;
      }

      if (!this.options.includeHidden && isElementHidden(el)) {
        continue;
      }

      if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'META' ||
          el.tagName === 'LINK' || el.tagName === 'NOSCRIPT') {
        continue;
      }

      if (inspected > 0 && inspected % 100 === 0) {
        await yieldToMain();
      }

      const element = this.inspectElement(el);
      elements.push(element);
      inspected++;
    }

    const duration = performance.now() - startTime;
    return { elements, limitations, duration };
  }

  inspectElement(el: HTMLElement): InspectedElement {
    const id = `el-${this.elementIdCounter++}`;
    const tagName = el.tagName.toLowerCase();
    const classes = Array.from(el.classList);
    const attributes: Record<string, string> = {};
    const boundingBox = this.getBoundingBox(el);

    for (let i = 0; i < el.attributes.length && i < 50; i++) {
      const attr = el.attributes[i];
      if (attr.name !== 'style') {
        attributes[attr.name] = attr.value.substring(0, 200);
      }
    }

    const textPreview = (el.textContent || '').substring(0, 100).replace(/\s+/g, ' ').trim();
    const isVisible = isElementVisible(el);
    const isInViewport = this.isInViewport(el);

    const computedResult = extractComputedStyles(el, {
      properties: this.options.properties as readonly string[],
      includePseudoElements: this.options.includePseudoElements,
      includeInherited: this.options.includeInherited,
    });

    const declaredRules = extractDeclaredRules(el);

    const inlineStyles: Record<string, string> = {};
    const styleAttr = el.getAttribute('style');
    if (styleAttr) {
      const parts = styleAttr.split(';');
      for (const part of parts) {
        const colonIndex = part.indexOf(':');
        if (colonIndex !== -1) {
          const prop = part.slice(0, colonIndex).trim();
          const val = part.slice(colonIndex + 1).trim();
          if (prop && val) {
            inlineStyles[prop] = val;
          }
        }
      }
    }

    const selector = generateStableSelector(el);
    const xpath = generateXPath(el);

    return {
      id,
      tagName,
      textPreview,
      selector,
      xpath,
      classes,
      attributes,
      boundingBox,
      isVisible,
      isInViewport,
      computedStyles: computedResult.computedStyles,
      declaredRules,
      inlineStyles,
      pseudoElements: computedResult.pseudoElements,
    };
  }

  private getBoundingBox(el: HTMLElement): InspectedElement['boundingBox'] {
    try {
      const rect = el.getBoundingClientRect();
      return {
        x: rect.x,
        y: rect.y,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      };
    } catch {
      return null;
    }
  }

  private isInViewport(el: HTMLElement): boolean {
    try {
      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
      return rect.top < viewportHeight && rect.left < viewportWidth && rect.bottom > 0 && rect.right > 0;
    } catch {
      return false;
    }
  }
}

function isElementVisible(el: HTMLElement): boolean {
  try {
    const style = getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  } catch {
    return true;
  }
}

function isElementHidden(el: HTMLElement): boolean {
  try {
    const style = getComputedStyle(el);
    return style.display === 'none' || style.visibility === 'hidden';
  } catch {
    return false;
  }
}

function yieldToMain(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}
