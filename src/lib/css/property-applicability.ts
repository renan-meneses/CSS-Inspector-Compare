const FLEX_PROPERTIES = new Set([
  'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'align-content',
  'order', 'flex-grow', 'flex-shrink', 'flex-basis',
]);

const GRID_PROPERTIES = new Set([
  'grid-template-columns', 'grid-template-rows', 'grid-template-areas',
  'grid-column-gap', 'grid-row-gap', 'gap', 'row-gap', 'column-gap',
  'justify-items', 'align-items', 'justify-content', 'align-content',
  'grid-auto-flow', 'grid-auto-columns', 'grid-auto-rows',
  'grid-column-start', 'grid-column-end', 'grid-row-start', 'grid-row-end',
  'grid-area',
]);

export function isPropertyApplicable(
  property: string,
  computedDisplay: string,
  computedPosition: string,
): boolean {
  const isFlex = computedDisplay === 'flex' || computedDisplay === 'inline-flex';
  const isGrid = computedDisplay === 'grid' || computedDisplay === 'inline-grid';

  if (FLEX_PROPERTIES.has(property) && !isFlex && !isGrid) {
    return false;
  }

  if (GRID_PROPERTIES.has(property) && !isGrid && !isFlex) {
    return false;
  }

  if (property === 'gap' || property === 'row-gap' || property === 'column-gap') {
    if (!isFlex && !isGrid) {
      return false;
    }
  }

  if (
    (property === 'top' || property === 'left') &&
    (computedPosition === 'static')
  ) {
    return false;
  }

  if (
    (property === 'right' || property === 'bottom') &&
    (computedPosition === 'static')
  ) {
    return false;
  }

  if (property === 'z-index' && computedPosition === 'static') {
    return false;
  }

  return true;
}

export function getNotApplicableReason(
  property: string,
  computedDisplay: string,
  computedPosition: string,
): string | null {
  if (FLEX_PROPERTIES.has(property)) {
    if (computedDisplay !== 'flex' && computedDisplay !== 'inline-flex') {
      return `Property "${property}" applies to flex containers, but this element has display: ${computedDisplay}.`;
    }
  }

  if (GRID_PROPERTIES.has(property)) {
    if (computedDisplay !== 'grid' && computedDisplay !== 'inline-grid') {
      return `Property "${property}" applies to grid containers, but this element has display: ${computedDisplay}.`;
    }
  }

  if (property === 'gap' || property === 'row-gap' || property === 'column-gap') {
    if (
      computedDisplay !== 'flex' && computedDisplay !== 'inline-flex' &&
      computedDisplay !== 'grid' && computedDisplay !== 'inline-grid'
    ) {
      return `Property "${property}" requires a flex or grid container, but this element has display: ${computedDisplay}.`;
    }
  }

  if (
    (property === 'top' || property === 'left' || property === 'right' || property === 'bottom') &&
    computedPosition === 'static'
  ) {
    return `Property "${property}" has no effect on statically positioned elements. This element has position: static.`;
  }

  if (property === 'z-index' && computedPosition === 'static') {
    return `Property "z-index" has no effect on statically positioned elements. This element has position: static.`;
  }

  return null;
}
