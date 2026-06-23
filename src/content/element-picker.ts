export class ElementPicker {
  private enabled = false;
  private overlay: HTMLDivElement | null = null;
  private tooltip: HTMLDivElement | null = null;
  private currentTarget: Element | null = null;
  private onSelect: ((element: Element) => void) | null = null;
  private onCancel: (() => void) | null = null;

  private readonly PREFIX = 'css-inspector-compare';

  start(
    onSelect: (element: Element) => void,
    onCancel?: () => void,
  ): void {
    if (this.enabled) return;
    this.enabled = true;
    this.onSelect = onSelect;
    this.onCancel = onCancel || null;

    this.createOverlay();
    this.createTooltip();

    document.addEventListener('mousemove', this.handleMouseMove, true);
    document.addEventListener('click', this.handleClick, true);
    document.addEventListener('keydown', this.handleKeyDown, true);

    document.body.style.cursor = 'crosshair';
  }

  stop(): void {
    if (!this.enabled) return;
    this.enabled = false;

    document.removeEventListener('mousemove', this.handleMouseMove, true);
    document.removeEventListener('click', this.handleClick, true);
    document.removeEventListener('keydown', this.handleKeyDown, true);

    document.body.style.cursor = '';

    this.removeOverlay();
    this.removeTooltip();
    this.currentTarget = null;
  }

  private createOverlay(): void {
    this.overlay = document.createElement('div');
    this.overlay.className = `${this.PREFIX}-overlay`;
    this.overlay.style.cssText = `
      position: fixed;
      pointer-events: none;
      z-index: 2147483647;
      border: 2px solid #4A90D9;
      background: rgba(74, 144, 217, 0.1);
      display: none;
      box-sizing: border-box;
    `;
    document.documentElement.appendChild(this.overlay);
  }

  private createTooltip(): void {
    this.tooltip = document.createElement('div');
    this.tooltip.className = `${this.PREFIX}-tooltip`;
    this.tooltip.style.cssText = `
      position: fixed;
      pointer-events: none;
      z-index: 2147483647;
      background: #1a1a2e;
      color: #fff;
      font-family: monospace;
      font-size: 12px;
      padding: 6px 10px;
      border-radius: 4px;
      display: none;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      max-width: 400px;
      white-space: nowrap;
    `;
    document.documentElement.appendChild(this.tooltip);
  }

  private removeOverlay(): void {
    if (this.overlay?.parentNode) {
      this.overlay.parentNode.removeChild(this.overlay);
    }
    this.overlay = null;
  }

  private removeTooltip(): void {
    if (this.tooltip?.parentNode) {
      this.tooltip.parentNode.removeChild(this.tooltip);
    }
    this.tooltip = null;
  }

  private handleMouseMove = (e: MouseEvent): void => {
    if (!this.enabled) return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (target && target !== this.currentTarget && target !== document.documentElement && target !== document.body) {
      this.currentTarget = target;
      this.updateOverlay(target as HTMLElement);
      this.updateTooltip(target as HTMLElement, e.clientX, e.clientY);
    }
  };

  private handleClick = (e: MouseEvent): void => {
    if (!this.enabled) return;
    e.preventDefault();
    e.stopPropagation();

    if (this.currentTarget) {
      this.onSelect?.(this.currentTarget);
    }

    this.stop();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this.enabled) {
      this.stop();
      this.onCancel?.();
    }
  };

  private updateOverlay(el: HTMLElement): void {
    if (!this.overlay) return;
    const rect = el.getBoundingClientRect();
    this.overlay.style.display = 'block';
    this.overlay.style.top = `${rect.top + window.scrollY}px`;
    this.overlay.style.left = `${rect.left + window.scrollX}px`;
    this.overlay.style.width = `${rect.width}px`;
    this.overlay.style.height = `${rect.height}px`;
  }

  private updateTooltip(el: HTMLElement, mouseX: number, mouseY: number): void {
    if (!this.tooltip) return;
    const tag = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : '';
    const classes = Array.from(el.classList).slice(0, 3).join('.');
    const rect = el.getBoundingClientRect();
    const info = `${tag}${id}${classes ? '.' + classes : ''} | ${Math.round(rect.width)}×${Math.round(rect.height)}`;

    this.tooltip.textContent = info;
    this.tooltip.style.display = 'block';

    let x = mouseX + 15;
    let y = mouseY + 15;
    const tooltipRect = this.tooltip.getBoundingClientRect();
    if (x + tooltipRect.width > window.innerWidth) x = mouseX - tooltipRect.width - 15;
    if (y + tooltipRect.height > window.innerHeight) y = mouseY - tooltipRect.height - 15;
    this.tooltip.style.left = `${x}px`;
    this.tooltip.style.top = `${y}px`;
  }
}
