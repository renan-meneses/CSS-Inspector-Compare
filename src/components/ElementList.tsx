import React from 'react';
import type { InspectedElement } from '../types/analysis';

interface ElementListProps {
  elements: InspectedElement[];
  onSelectElement: (element: InspectedElement) => void;
  onHighlightElement: (elementId: string, selector: string) => void;
}

export function ElementList({ elements, onSelectElement, onHighlightElement }: ElementListProps) {
  return (
    <div className="element-list">
      {elements.map((el) => (
        <div
          key={el.id}
          className="element-item"
          onClick={() => onSelectElement(el)}
          onMouseEnter={() => onHighlightElement(el.id, el.selector)}
        >
          <div className="element-tag">&lt;{el.tagName}&gt;</div>
          <div className="element-classes">{el.classes.slice(0, 3).join('.')}</div>
          <div className="element-dims">
            {el.boundingBox ? `${Math.round(el.boundingBox.width)}×${Math.round(el.boundingBox.height)}` : '?'}
          </div>
        </div>
      ))}
    </div>
  );
}
