import React from 'react';
import type { DeclaredCssRule } from '../types/analysis';

interface CssRuleSourceProps {
  rule: DeclaredCssRule;
}

export function CssRuleSource({ rule }: CssRuleSourceProps) {
  return (
    <div className={`css-rule-source ${rule.matched ? 'matched' : 'overridden'}`}>
      <div className="rule-selector">{rule.selector}</div>
      <div className="rule-source-info">
        <span className="source-name">{rule.source}</span>
        {rule.line && <span className="source-line">line {rule.line}</span>}
        <span className="specificity">({rule.specificity.join(', ')})</span>
        {rule.mediaQuery && <span className="media-query">@media {rule.mediaQuery}</span>}
      </div>
      <div className="rule-declarations">
        {Object.entries(rule.declarations).map(([prop, val]) => (
          <div key={prop} className={`declaration ${rule.importantProperties.includes(prop) ? 'important' : ''}`}>
            <span className="decl-prop">{prop}</span>: <span className="decl-value">{val}</span>
            {rule.importantProperties.includes(prop) && <span className="important-flag"> !important</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
