import React, { useEffect, useState, useCallback } from 'react';
import type { PageAnalysis, CssClassInspection } from '../types/analysis';
import { compareExpectedWithActual } from '../lib/css/compare-css';
import { parseCssBlock } from '../lib/css/parse-css';

type ViewState = 'loading' | 'empty' | 'classes' | 'detail';

export function SidePanel() {
  const [viewState, setViewState] = useState<ViewState>('loading');
  const [analysis, setAnalysis] = useState<PageAnalysis | null>(null);
  const [selectedClass, setSelectedClass] = useState<CssClassInspection | null>(null);
  const [expectedCss, setExpectedCss] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showExpectedEditor, setShowExpectedEditor] = useState(false);

  useEffect(() => {
    loadAnalysis();
  }, []);

  const loadAnalysis = async () => {
    setViewState('loading');
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_ANALYSIS_STATE' });
      if (response?.success && response.data) {
        setAnalysis(response.data as PageAnalysis);
        setViewState('classes');
      } else {
        setViewState('empty');
      }
    } catch {
      setViewState('empty');
    }
  };

  const handleAnalyzePage = async () => {
    setViewState('loading');
    setError(null);
    try {
      const response = await chrome.runtime.sendMessage({ type: 'ANALYZE_PAGE' });
      if (response?.success && response.data) {
        setAnalysis(response.data as PageAnalysis);
        setViewState('classes');
      } else {
        throw new Error(response?.error?.message || 'Analysis failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
      setViewState('empty');
    }
  };

  const handleSelectClass = (cls: CssClassInspection) => {
    setSelectedClass(cls);
    setShowExpectedEditor(true);
    if (cls.expectedCss) {
      const cssText = Object.entries(cls.expectedCss)
        .map(([prop, val]) => `  ${prop}: ${val};`)
        .join('\n');
      setExpectedCss(cssText);
    } else {
      setExpectedCss('');
    }
  };

  const handleSaveExpectedCss = useCallback(async () => {
    if (!selectedClass) return;
    const cssBlock = parseCssBlock(expectedCss);
    selectedClass.expectedCss = cssBlock;

    const comparison = compareExpectedWithActual(
      cssBlock,
      selectedClass.commonComputedStyles,
      selectedClass.declaredRules,
      {
        computedDisplay: selectedClass.commonComputedStyles.display,
        computedPosition: selectedClass.commonComputedStyles.position,
      },
    );
    selectedClass.comparison = comparison;

    await chrome.runtime.sendMessage({
      type: 'SAVE_EXPECTED_CSS',
      payload: { className: selectedClass.className, css: expectedCss },
    });

    setSelectedClass({ ...selectedClass });
  }, [selectedClass, expectedCss]);

  const handleCompare = useCallback(() => {
    if (!selectedClass) return;
    const cssBlock = parseCssBlock(expectedCss);
    selectedClass.expectedCss = cssBlock;

    const comparison = compareExpectedWithActual(
      cssBlock,
      selectedClass.commonComputedStyles,
      selectedClass.declaredRules,
      {
        computedDisplay: selectedClass.commonComputedStyles.display,
        computedPosition: selectedClass.commonComputedStyles.position,
      },
    );
    selectedClass.comparison = comparison;
    setSelectedClass({ ...selectedClass });
  }, [selectedClass, expectedCss]);

  const handleHighlightElement = (elementId: string, selector: string) => {
    chrome.runtime.sendMessage({
      type: 'HIGHLIGHT_ELEMENT',
      payload: { elementId, selector },
    });
  };

  const handleStartPicker = () => {
    chrome.runtime.sendMessage({ type: 'START_ELEMENT_PICKER' });
  };

  const filteredClasses = analysis?.classes.filter((cls) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      cls.className.toLowerCase().includes(q) ||
      cls.sampleElements.some((el) => el.selector.toLowerCase().includes(q)) ||
      cls.sampleElements.some((el) => el.tagName.toLowerCase().includes(q))
    );
  }) || [];

  if (viewState === 'loading') {
    return (
      <div className="side-panel">
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Loading analysis...</p>
        </div>
      </div>
    );
  }

  if (viewState === 'empty') {
    return (
      <div className="side-panel">
        <div className="panel-header">
          <h1>CSS Inspector Compare</h1>
        </div>
        <div className="empty-state">
          <div className="empty-icon">◈</div>
          <h2>No Analysis</h2>
          <p>Analyze the current page to inspect its CSS classes and styles.</p>
          <button className="btn btn-primary" onClick={handleAnalyzePage}>
            Analyze Current Page
          </button>
          {error && <div className="error-message">{error}</div>}
        </div>
      </div>
    );
  }

  if (selectedClass && showExpectedEditor) {
    return (
      <div className="side-panel">
        <div className="panel-header">
          <button className="btn btn-ghost" onClick={() => { setShowExpectedEditor(false); setSelectedClass(null); }}>
            ← Back
          </button>
          <h2>{selectedClass.className}</h2>
        </div>

        <div className="panel-content">
          <div className="class-info">
            <span className="badge">{selectedClass.elementCount} elements</span>
            <span className="badge badge-secondary">{selectedClass.visibleElementCount} visible</span>
            {selectedClass.comparison && (
              <span className={`badge ${
                selectedClass.comparison.summary.compliancePercentage >= 80 ? 'badge-success' :
                selectedClass.comparison.summary.compliancePercentage >= 50 ? 'badge-warning' : 'badge-danger'
              }`}>
                {selectedClass.comparison.summary.compliancePercentage}% compliance
              </span>
            )}
          </div>

          <div className="section">
            <h3>Expected CSS</h3>
            <textarea
              className="css-editor"
              value={expectedCss}
              onChange={(e) => setExpectedCss(e.target.value)}
              placeholder=".class-name {&#10;  property: value;&#10;}"
              rows={8}
              spellCheck={false}
            />
            <div className="btn-group">
              <button className="btn btn-primary" onClick={handleCompare}>Compare</button>
              <button className="btn btn-secondary" onClick={handleSaveExpectedCss}>Save</button>
              <button className="btn btn-ghost" onClick={() => setExpectedCss('')}>Clear</button>
            </div>
          </div>

          {selectedClass.comparison && (
            <div className="section">
              <h3>Comparison Results</h3>
              <div className="comparison-summary">
                <div className="summary-stat"><span className="stat-value stat-match">{selectedClass.comparison.summary.matches}</span> Match</div>
                <div className="summary-stat"><span className="stat-value stat-equiv">{selectedClass.comparison.summary.equivalents}</span> Equivalent</div>
                <div className="summary-stat"><span className="stat-value stat-mismatch">{selectedClass.comparison.summary.mismatches}</span> Mismatch</div>
                <div className="summary-stat"><span className="stat-value stat-missing">{selectedClass.comparison.summary.missing}</span> Missing</div>
                <div className="summary-stat"><span className="stat-value stat-overridden">{selectedClass.comparison.summary.overridden}</span> Overridden</div>
              </div>

              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Expected</th>
                    <th>Actual</th>
                    <th>Status</th>
                    <th>Explanation</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedClass.comparison.properties.map((prop) => (
                    <tr key={prop.property} className={`status-${prop.status}`}>
                      <td><code>{prop.property}</code></td>
                      <td><code>{prop.expected || '-'}</code></td>
                      <td><code>{prop.actual || '-'}</code></td>
                      <td><span className={`status-badge status-${prop.status}`}>{prop.status}</span></td>
                      <td className="explanation">{prop.explanation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="section">
            <h3>Sample Elements</h3>
            {selectedClass.sampleElements.slice(0, 5).map((el) => (
              <div key={el.id} className="element-card" onClick={() => handleHighlightElement(el.id, el.selector)}>
                <div className="element-tag">&lt;{el.tagName}&gt;</div>
                <div className="element-selector">{el.selector}</div>
                <div className="element-dims">{el.boundingBox ? `${Math.round(el.boundingBox.width)}×${Math.round(el.boundingBox.height)}` : '?'}</div>
              </div>
            ))}
            <button className="btn btn-ghost" onClick={handleStartPicker}>
              Pick element on page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="side-panel">
      <div className="panel-header">
        <h1>CSS Inspector Compare</h1>
        <div className="header-actions">
          <button className="btn btn-sm" onClick={handleAnalyzePage} title="Reanalyze">↻</button>
          <button className="btn btn-sm" onClick={handleStartPicker} title="Pick element">☝</button>
        </div>
      </div>

      {analysis && (
        <div className="analysis-summary-bar">
          <span>{analysis.elementCount} elements</span>
          <span>{analysis.classCount} classes</span>
          <span>{analysis.viewport.width}×{analysis.viewport.height}</span>
        </div>
      )}

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search classes, selectors, tags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="class-list">
        {filteredClasses.map((cls) => (
          <div
            key={cls.className}
            className="class-item"
            onClick={() => handleSelectClass(cls)}
          >
            <div className="class-name">{cls.className}</div>
            <div className="class-meta">
              <span className="count">{cls.elementCount} elements</span>
              {cls.comparison && (
                <span className={`compliance ${
                  cls.comparison.summary.compliancePercentage >= 80 ? 'high' :
                  cls.comparison.summary.compliancePercentage >= 50 ? 'medium' : 'low'
                }`}>
                  {cls.comparison.summary.compliancePercentage}%
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
