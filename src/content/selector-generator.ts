const DATA_ATTRIBUTE_PRIORITY = ['data-testid', 'data-test', 'data-cy', 'data-test-id', 'data-qa'];

export function generateStableSelector(element: Element): string {
  if (element.id) {
    return `#${CSS.escape(element.id)}`;
  }

  for (const attr of DATA_ATTRIBUTE_PRIORITY) {
    const value = element.getAttribute(attr);
    if (value) {
      return `[${attr}="${CSS.escape(value)}"]`;
    }
  }

  const ariaLabel = element.getAttribute('aria-label');
  if (ariaLabel) {
    return `[aria-label="${CSS.escape(ariaLabel)}"]`;
  }

  const role = element.getAttribute('role');
  if (role) {
    return `${element.tagName.toLowerCase()}[role="${CSS.escape(role)}"]`;
  }

  const classes = Array.from(element.classList)
    .filter((cls) => !isGeneratedClass(cls))
    .slice(0, 3);

  if (classes.length > 0) {
    return `${element.tagName.toLowerCase()}${classes.map((c) => `.${CSS.escape(c)}`).join('')}`;
  }

  return buildDomPath(element);
}

function buildDomPath(element: Element): string {
  const path: string[] = [];
  let current: Element | null = element;

  while (current && current !== document.body && current !== document.documentElement) {
    const tag = current.tagName.toLowerCase();
    const parent: Element | null = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(
        (sibling: Element) => sibling.tagName === current!.tagName,
      );
      const index = siblings.indexOf(current) + 1;
      path.unshift(`${tag}:nth-child(${index})`);
    } else {
      path.unshift(tag);
    }
    current = parent;
  }

  path.unshift('html');
  return path.join(' > ');
}

function isGeneratedClass(className: string): boolean {
  const patterns = [
    /^css-[a-z0-9]+$/,
    /^sc-[a-zA-Z0-9]+$/,
    /^jsx-[0-9]+$/,
    /^ng-star-inserted$/,
    /^_[0-9a-z]+_[0-9a-z]+$/,
    /^[a-z]{1,2}[0-9]{2,}[a-z]{0,2}$/,
  ];
  return patterns.some((pattern) => pattern.test(className));
}

export function generateXPath(element: Element): string {
  const parts: string[] = [];
  let current: Element | null = element;

  while (current && current !== document.documentElement) {
    const tag = current.tagName.toLowerCase();
    const parent: Element | null = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(
        (sibling: Element) => sibling.tagName === current!.tagName,
      );
      const index = siblings.indexOf(current) + 1;
      parts.unshift(`${tag}[${index}]`);
    } else {
      parts.unshift(tag);
    }
    current = parent;
  }

  parts.unshift('html[1]');
  return '/' + parts.join('/');
}
