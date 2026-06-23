export interface ExtensionSettings {
  defaultProperties: string[];
  maxElements: number;
  includeHidden: boolean;
  includePseudoElements: boolean;
  includeInherited: boolean;
  visibleOnly: boolean;
  strictMode: boolean;
  autoAnalyze: boolean;
  enableOverlays: boolean;
  overlayOpacity: number;
  overlayColor: string;
  ignoredSelectors: string[];
  ignoredClassPatterns: string[];
  generatedClassPatterns: string[];
  storageBehavior: 'save-automatic' | 'save-manual' | 'save-on-exit';
  exportFormat: 'json' | 'html' | 'markdown';
  theme: 'light' | 'dark' | 'system';
  language: string;
}

export const DEFAULT_SETTINGS: ExtensionSettings = {
  defaultProperties: [
    'display', 'position', 'width', 'height', 'min-width', 'min-height',
    'max-width', 'max-height', 'margin-top', 'margin-right', 'margin-bottom',
    'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'gap', 'color', 'background-color', 'border-radius', 'font-family', 'font-size',
    'font-weight', 'line-height', 'text-align', 'opacity', 'visibility',
    'flex-direction', 'flex-wrap', 'justify-content', 'align-items',
    'box-shadow', 'transform', 'cursor',
  ],
  maxElements: 500,
  includeHidden: false,
  includePseudoElements: false,
  includeInherited: false,
  visibleOnly: true,
  strictMode: false,
  autoAnalyze: false,
  enableOverlays: true,
  overlayOpacity: 0.3,
  overlayColor: '#4A90D9',
  ignoredSelectors: [],
  ignoredClassPatterns: [],
  generatedClassPatterns: [
    '^css-[a-z0-9]+$',
    '^sc-[a-zA-Z0-9]+$',
    '^jsx-[0-9]+$',
    '^ng-star-inserted$',
    '^_[0-9a-z]+_[0-9a-z]+$',
  ],
  storageBehavior: 'save-automatic',
  exportFormat: 'json',
  theme: 'system',
  language: 'en',
};
