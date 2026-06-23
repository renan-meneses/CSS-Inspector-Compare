import type { PageAnalysis } from './analysis';

export type ExtensionMessage =
  | {
      type: 'ANALYZE_PAGE';
      payload: AnalyzePageRequest;
    }
  | {
      type: 'ANALYSIS_PROGRESS';
      payload: AnalysisProgress;
    }
  | {
      type: 'ANALYSIS_COMPLETED';
      payload: PageAnalysis;
    }
  | {
      type: 'ANALYSIS_FAILED';
      payload: ExtensionError;
    }
  | {
      type: 'START_ELEMENT_PICKER';
    }
  | {
      type: 'STOP_ELEMENT_PICKER';
    }
  | {
      type: 'ELEMENT_SELECTED';
      payload: {
        elementId: string;
        selector: string;
        tagName: string;
        classes: string[];
      };
    }
  | {
      type: 'HIGHLIGHT_ELEMENT';
      payload: {
        elementId: string;
      };
    }
  | {
      type: 'CLEAR_HIGHLIGHT';
    }
  | {
      type: 'TOGGLE_OVERLAYS';
      payload: {
        enabled: boolean;
      };
    }
  | {
      type: 'SAVE_EXPECTED_CSS';
      payload: {
        className: string;
        css: string;
      };
    }
  | {
      type: 'COMPARE_CSS';
      payload: {
        className: string;
        css: string;
      };
    }
  | {
      type: 'COMPARISON_RESULT';
      payload: {
        className: string;
        comparison: import('./analysis').CssComparisonResult;
      };
    }
  | {
      type: 'LOAD_ANALYSIS';
      payload: {
        projectId: string;
      };
    }
  | {
      type: 'SAVE_ANALYSIS';
      payload: {
        name?: string;
      };
    }
  | {
      type: 'EXPORT_REPORT';
      payload: {
        format: 'json' | 'html' | 'markdown';
        projectId: string;
      };
    }
  | {
      type: 'SETTINGS_UPDATED';
      payload: Record<string, unknown>;
    }
  | {
      type: 'GET_ANALYSIS_STATE';
    }
  | {
      type: 'ANALYSIS_STATE';
      payload: PageAnalysis | null;
    }
  | {
      type: 'OPEN_SIDE_PANEL';
    }
  | {
      type: 'RESTRICTED_PAGE';
      payload: {
        url: string;
        reason: string;
      };
    };

export interface AnalyzePageRequest {
  options?: {
    maxElements?: number;
    includeHidden?: boolean;
    includePseudoElements?: boolean;
    includeInherited?: boolean;
    visibleOnly?: boolean;
    properties?: string[];
  };
}

export interface AnalysisProgress {
  phase: 'injecting' | 'inspecting-dom' | 'extracting-styles' | 'grouping-classes' | 'finalizing';
  progress: number;
  message: string;
}

export interface ExtensionError {
  code: string;
  message: string;
  details?: string;
  recoverable: boolean;
}

export type MessageResponse =
  | { success: true; data?: unknown }
  | { success: false; error: ExtensionError };
