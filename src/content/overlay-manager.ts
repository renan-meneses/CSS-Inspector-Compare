export class OverlayManager {
  private overlays: Map<string, HTMLDivElement> = new Map();
  private enabled = true;
  private readonly PREFIX = 'css-inspector-compare';

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.removeAll();
    }
  }

  highlightElement(elementId: string, selector: string): void {
    if (!this.enabled) return;

    this.removeHighlight();

    let element: Element | null = null;
    try {
      if (selector.startsWith('#')) {
        element = document.getElementById(selector.slice(1));
      } else {
        element = document.querySelector(selector);
      }
    } catch {
    }

    if (!element) {
      const allElements = document.querySelectorAll('*');
      for (let i = 0; i < allElements.length; i++) {
        const el = allElements[i];
        if (el.getAttribute('data-css-inspector-id') === elementId) {
          element = el;
          break;
        }
      }
    }

    if (!(element instanceof HTMLElement)) return;

    const rect = element.getBoundingClientRect();
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollLeft = window.scrollX || document.documentElement.scrollLeft;

    const overlay = document.createElement('div');
    overlay.className = `${this.PREFIX}-highlight`;
    overlay.dataset.extension = 'css-inspector-compare';
    overlay.style.cssText = `
      position: absolute;
      pointer-events: none;
      z-index: 2147483646;
      top: ${rect.top + scrollTop}px;
      left: ${rect.left + scrollLeft}px;
      width: ${rect.width}px;
      height: ${rect.height}px;
      border: 2px solid #4A90D9;
      background: rgba(74, 144, 217, 0.15);
      box-sizing: border-box;
      transition: all 0.15s ease;
    `;

    document.documentElement.appendChild(overlay);
    this.overlays.set('highlight', overlay);

    element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  removeHighlight(): void {
    const overlay = this.overlays.get('highlight');
    if (overlay?.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
    this.overlays.delete('highlight');
  }

  removeAll(): void {
    for (const [, overlay] of this.overlays) {
      if (overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
    }
    this.overlays.clear();
  }

  cleanup(): void {
    this.removeAll();
    const elements = document.querySelectorAll(`[data-extension="css-inspector-compare"]`);
    elements.forEach((el) => el.parentNode?.removeChild(el));
  }
}
