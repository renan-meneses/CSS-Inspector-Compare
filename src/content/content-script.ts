import { DOMInspector } from './dom-inspector';
import { ElementPicker } from './element-picker';
import { OverlayManager } from './overlay-manager';
import { generateStableSelector } from './selector-generator';
import type { CssClassInspection, PageAnalysis, InspectedElement } from '../types/analysis';
import { compareExpectedWithActual } from '../lib/css/compare-css';
import { parseCssBlock } from '../lib/css/parse-css';

let currentAnalysis: PageAnalysis | null = null;
const overlayManager = new OverlayManager();
const elementPicker = new ElementPicker();

function handleStartElementPicker(): void {
  elementPicker.start(
    (element) => {
      overlayManager.highlightElement('picked', generateStableSelector(element));
      const classes = Array.from(element.classList);
      chrome.runtime.sendMessage({
        type: 'ELEMENT_SELECTED',
        payload: {
          elementId: 'picked',
          selector: generateStableSelector(element),
          tagName: element.tagName.toLowerCase(),
          classes,
        },
      });
    },
    () => {
      overlayManager.removeHighlight();
    },
  );
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  switch (message.type) {
    case 'ANALYZE_PAGE':
      handleAnalyzePage(message.payload)
        .then(sendResponse)
        .catch((err) => sendResponse({ error: err.message }));
      return true;

    case 'START_ELEMENT_PICKER':
      handleStartElementPicker();
      sendResponse({ success: true });
      return true;

    case 'STOP_ELEMENT_PICKER':
      elementPicker.stop();
      sendResponse({ success: true });
      return false;

    case 'HIGHLIGHT_ELEMENT':
      if (message.payload) {
        overlayManager.highlightElement(message.payload.elementId, message.payload.selector || '');
      }
      sendResponse({ success: true });
      return false;

    case 'CLEAR_HIGHLIGHT':
      overlayManager.removeHighlight();
      sendResponse({ success: true });
      return false;

    case 'COMPARE_CSS':
      handleCompareCss(message.payload)
        .then(sendResponse)
        .catch((err) => sendResponse({ error: err.message }));
      return true;

    case 'TOGGLE_OVERLAYS':
      overlayManager.setEnabled(message.payload?.enabled !== false);
      sendResponse({ success: true });
      return false;

    default:
      sendResponse({ error: `Unknown message type: ${message.type}` });
      return false;
  }
});

async function handleAnalyzePage(payload?: { options?: Record<string, unknown> }): Promise<PageAnalysis> {
  const inspector = new DOMInspector({
    maxElements: (payload?.options?.maxElements as number) || 500,
    visibleOnly: (payload?.options?.visibleOnly as boolean) ?? true,
    includeHidden: (payload?.options?.includeHidden as boolean) ?? false,
    includePseudoElements: (payload?.options?.includePseudoElements as boolean) ?? false,
    includeInherited: (payload?.options?.includeInherited as boolean) ?? false,
    properties: (payload?.options?.properties as string[]) || [
      'display', 'position', 'width', 'height', 'min-width', 'min-height',
      'max-width', 'max-height', 'margin-top', 'margin-right', 'margin-bottom',
      'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
      'gap', 'color', 'background-color', 'border-radius', 'font-family', 'font-size',
      'font-weight', 'line-height', 'text-align', 'opacity', 'visibility',
      'flex-direction', 'flex-wrap', 'justify-content', 'align-items',
      'box-shadow', 'transform', 'cursor',
    ],
  });

  const { elements, limitations, duration } = await inspector.inspect();
  const classes = groupElementsByClass(elements);

  const analysis: PageAnalysis = {
    id: crypto.randomUUID(),
    pageUrl: window.location.href,
    pageTitle: document.title,
    origin: window.location.origin,
    analyzedAt: new Date().toISOString(),
    duration,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
    },
    elementCount: elements.length,
    classCount: classes.length,
    classes,
    summary: {
      totalElements: elements.length,
      totalClasses: classes.length,
      visibleElements: elements.filter((e) => e.isVisible).length,
      hiddenElements: elements.filter((e) => !e.isVisible).length,
      conflictingClasses: classes.filter((c) => Object.keys(c.conflictingComputedStyles).length > 0).length,
      classesWithExpectedCss: classes.filter((c) => c.expectedCss && Object.keys(c.expectedCss).length > 0).length,
      inaccessibleStylesheets: 0,
      matchingProperties: 0,
      equivalentProperties: 0,
      mismatchingProperties: 0,
      missingProperties: 0,
      overriddenProperties: 0,
      unexpectedProperties: 0,
      analysisDuration: duration,
    },
    limitations,
  };

  currentAnalysis = analysis;

  chrome.runtime.sendMessage({
    type: 'ANALYSIS_COMPLETED',
    payload: analysis,
  });

  return analysis;
}

function groupElementsByClass(elements: InspectedElement[]): CssClassInspection[] {
  const classMap = new Map<string, InspectedElement[]>();

  for (const element of elements) {
    const effectiveClasses = element.classes.length > 0
      ? element.classes
      : ['(no-class)'];

    for (const className of effectiveClasses) {
      if (!classMap.has(className)) {
        classMap.set(className, []);
      }
      classMap.get(className)!.push(element);
    }
  }

  const result: CssClassInspection[] = [];

  for (const [className, classElements] of classMap) {
    const sampleElements = classElements.slice(0, 10);
    const visibleCount = classElements.filter((e) => e.isVisible).length;

    const commonComputedStyles: Record<string, string> = {};
    const conflictingComputedStyles: CssClassInspection['conflictingComputedStyles'] = {};
    const allDeclaredRules = new Map<string, import('../types/analysis').DeclaredCssRule>();
    const sourceFiles = new Set<string>();

    if (classElements.length > 0) {
      const firstElement = classElements[0];
      for (const [prop] of Object.entries(firstElement.computedStyles)) {
        const conflicts: Array<{ value: string; elementIds: string[] }> = [];
        const valueMap = new Map<string, string[]>();

        for (const el of classElements) {
          const elValue = el.computedStyles[prop] ?? '';
          if (!valueMap.has(elValue)) {
            valueMap.set(elValue, []);
          }
          valueMap.get(elValue)!.push(el.id);
        }

        if (valueMap.size === 1) {
          commonComputedStyles[prop] = firstElement.computedStyles[prop];
        } else {
          for (const [val, ids] of valueMap) {
            conflicts.push({ value: val, elementIds: ids });
          }
          conflictingComputedStyles[prop] = conflicts;
        }
      }
    }

    for (const el of classElements) {
      for (const rule of el.declaredRules) {
        const key = `${rule.selector}:${rule.source}`;
        if (!allDeclaredRules.has(key)) {
          allDeclaredRules.set(key, rule);
        }
        sourceFiles.add(rule.source);
      }
    }

    result.push({
      className,
      elementCount: classElements.length,
      visibleElementCount: visibleCount,
      sampleElements,
      commonComputedStyles,
      conflictingComputedStyles,
      declaredRules: Array.from(allDeclaredRules.values()),
      sourceFiles: Array.from(sourceFiles),
    });
  }

  result.sort((a, b) => b.elementCount - a.elementCount);
  return result;
}

async function handleCompareCss(payload: { className: string; css: string }): Promise<unknown> {
  if (!currentAnalysis) {
    return { error: 'No current analysis' };
  }

  const classInspection = currentAnalysis.classes.find((c) => c.className === payload.className);
  if (!classInspection) {
    return { error: `Class "${payload.className}" not found` };
  }

  const expectedCss = parseCssBlock(payload.css);
  const actualComputed = classInspection.commonComputedStyles;
  const declaredRules = classInspection.declaredRules;

  const comparison = compareExpectedWithActual(expectedCss, actualComputed, declaredRules, {
    strictMode: false,
    computedDisplay: actualComputed.display,
    computedPosition: actualComputed.position,
  });

  classInspection.expectedCss = expectedCss;
  classInspection.comparison = comparison;

  return { success: true, comparison };
}

window.addEventListener('unload', () => {
  overlayManager.cleanup();
  elementPicker.stop();
});
