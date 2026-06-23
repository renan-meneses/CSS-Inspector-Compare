export function calculateSpecificity(selector: string): [number, number, number] {
  let idCount = 0;
  let classCount = 0;
  let tagCount = 0;

  const pseudoElements = new Set([
    'before', 'after', 'first-line', 'first-letter',
  ]);

  const parts = selector.split(/\s*[+>~\s]\s*/);

  for (const part of parts) {
    const cleaned = part.replace(/:not\([^)]*\)/g, (match) => {
      return match.replace(/\(([^)]+)\)/, (_, inner) => {
        const innerSpec = calculateSpecificity(inner);
        idCount += innerSpec[0];
        classCount += innerSpec[1];
        tagCount += innerSpec[2];
        return '';
      });
    });

    let currentPart = cleaned;

    const idMatches = currentPart.match(/#[a-zA-Z_][\w-]*/g);
    if (idMatches) {
      idCount += idMatches.length;
    }
    currentPart = currentPart.replace(/#[a-zA-Z_][\w-]*/g, '');

    const classMatches = currentPart.match(/\.[a-zA-Z_][\w-]*/g);
    if (classMatches) {
      classCount += classMatches.length;
    }
    currentPart = currentPart.replace(/\.[a-zA-Z_][\w-]*/g, '');

    const attrMatches = currentPart.match(/\[[^\]]+\]/g);
    if (attrMatches) {
      classCount += attrMatches.length;
    }
    currentPart = currentPart.replace(/\[[^\]]+\]/g, '');

    const pseudoMatches = currentPart.match(/::?[a-zA-Z_-]+/g);
    if (pseudoMatches) {
      for (const pseudo of pseudoMatches) {
        const name = pseudo.replace(/^::?/, '');
        if (pseudo.startsWith('::') && pseudoElements.has(name)) {
          tagCount += 1;
        } else {
          classCount += 1;
        }
      }
      currentPart = currentPart.replace(/::?[a-zA-Z_-]+/g, '');
    }

    currentPart = currentPart.replace(/[*]/g, '');

    if (currentPart.length > 0 && currentPart[0] !== ':') {
      tagCount += 1;
    }
  }

  const universalMatches = selector.match(/\*/g);
  if (universalMatches) {
  }

  return [idCount, classCount, tagCount];
}
