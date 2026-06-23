import React from 'react';
import type { InspectedElement } from '../types/analysis';

interface ElementDetailsProps {
  element: InspectedElement;
}

export function ElementDetails({ element }: ElementDetailsProps) {
  return (
    <div className="element-details">
      <div className="detail-section">
        <h4>Element Info</h4>
        <div className="detail-row"><span className="detail-label">Tag</span><code>&lt;{element.tagName}&gt;</code></div>
        <div className="detail-row"><span className="detail-label">Selector</span><code>{element.selector}</code></div>
        <div className="detail-row"><span className="detail-label">Classes</span><code>{element.classes.join(' ') || '(none)'}</code></div>
        <div className="detail-row"><span className="detail-label">Visible</span><span>{element.isVisible ? 'Yes' : 'No'}</span></div>
        <div className="detail-row"><span className="detail-label">In Viewport</span><span>{element.isInViewport ? 'Yes' : 'No'}</span></div>
      </div>

      {element.boundingBox && (
        <div className="detail-section">
          <h4>Dimensions</h4>
          <div className="detail-row"><span className="detail-label">Width</span><span>{Math.round(element.boundingBox.width)}px</span></div>
          <div className="detail-row"><span className="detail-label">Height</span><span>{Math.round(element.boundingBox.height)}px</span></div>
          <div className="detail-row"><span className="detail-label">Top</span><span>{Math.round(element.boundingBox.top)}px</span></div>
          <div className="detail-row"><span className="detail-label">Left</span><span>{Math.round(element.boundingBox.left)}px</span></div>
        </div>
      )}

      {Object.keys(element.computedStyles).length > 0 && (
        <div className="detail-section">
          <h4>Computed Styles</h4>
          {Object.entries(element.computedStyles).slice(0, 20).map(([prop, val]) => (
            <div key={prop} className="detail-row">
              <span className="detail-label">{prop}</span>
              <code>{val}</code>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
