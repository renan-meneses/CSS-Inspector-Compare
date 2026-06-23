import React, { useEffect, useState } from 'react';
import type { PageAnalysis, CssClassInspection } from '../../types/analysis';
import { compareExpectedWithActual } from '../../lib/css/compare-css';
import { parseCssBlock } from '../../lib/css/parse-css';

export function InspectorPage() {
  const [analysis, setAnalysis] = useState<PageAnalysis | null>(null);
  const [selectedClass, setSelectedClass] = useState<CssClassInspection | null>(null);
  const [expectedCss, setExpectedCss] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'list' | 'detail'>('list');

  useEffect(() => {
    loadAnalysis();
  }, []);

  const loadAnalysis = async () => {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_ANALYSIS_STATE' });
      if (response?.success && response.data) {
        setAnalysis(response.data as PageAnalysis);
      }
    } catch {}
  };

  const handleAnalyze = async () => {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'ANALYZE_PAGE' });
      if (response?.success && response.data) {
        setAnalysis(response.data as PageAnalysis);
      }
    } catch {}
  };

  const handleSelectClass = (cls: CssClassInspection) => {
    setSelectedClass(cls);
    setView('detail');
    if (cls.expectedCss) {
      setExpectedCss(
        Object.entries(cls.expectedCss)
          .map(([prop, val]) => `  ${prop}: ${val};`)
          .join('\n'),
      );
    } else {
      setExpectedCss('');
    }
  };

  const handleCompare = () => {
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
  };

  const filteredClasses = analysis?.classes.filter((cls) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return cls.className.toLowerCase().includes(q);
  }) || [];

  if (!analysis) {
    return (
      <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
        <h1>CSS Inspector Compare</h1>
        <p>No analysis loaded. Analyze a page to get started.</p>
        <button onClick={handleAnalyze} style={{
          padding: '10px 20px',
          background: '#4A90D9',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          cursor: 'pointer',
          fontSize: 14,
        }}>
          Analyze Current Page
        </button>
      </div>
    );
  }

  if (view === 'detail' && selectedClass) {
    return (
      <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif', maxWidth: 1000, margin: '0 auto' }}>
        <button onClick={() => setView('list')} style={{
          border: 'none', background: 'none', color: '#4A90D9', cursor: 'pointer',
          fontSize: 13, marginBottom: 16, padding: 0,
        }}>
          ← Back to class list
        </button>

        <h2 style={{ fontSize: 18, marginBottom: 12 }}>{selectedClass.className}</h2>

        <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
          <span style={{ fontSize: 12, color: '#6B7280' }}>{selectedClass.elementCount} elements</span>
          {selectedClass.comparison && (
            <span style={{ fontSize: 12, fontWeight: 600, color: selectedClass.comparison.summary.compliancePercentage >= 80 ? '#28A745' : '#DC3545' }}>
              {selectedClass.comparison.summary.compliancePercentage}% compliance
            </span>
          )}
        </div>

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#6B7280' }}>Expected CSS</h3>
          <textarea
            value={expectedCss}
            onChange={(e) => setExpectedCss(e.target.value)}
            style={{
              width: '100%',
              minHeight: 120,
              fontFamily: 'monospace',
              fontSize: 12,
              padding: 10,
              border: '1px solid #E5E7EB',
              borderRadius: 6,
              resize: 'vertical',
              lineHeight: 1.6,
            }}
            placeholder=".class-name { property: value; }"
          />
          <button onClick={handleCompare} style={{
            marginTop: 8,
            padding: '6px 16px',
            background: '#4A90D9',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 12,
          }}>
            Compare
          </button>
        </div>

        {selectedClass.comparison && (
          <div>
            <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#6B7280' }}>Results</h3>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 12,
              border: '1px solid #E5E7EB',
            }}>
              <thead>
                <tr style={{ background: '#F5F7FA', textAlign: 'left' }}>
                  <th style={{ padding: '8px 10px', borderBottom: '2px solid #E5E7EB' }}>Property</th>
                  <th style={{ padding: '8px 10px', borderBottom: '2px solid #E5E7EB' }}>Expected</th>
                  <th style={{ padding: '8px 10px', borderBottom: '2px solid #E5E7EB' }}>Actual</th>
                  <th style={{ padding: '8px 10px', borderBottom: '2px solid #E5E7EB' }}>Status</th>
                  <th style={{ padding: '8px 10px', borderBottom: '2px solid #E5E7EB' }}>Explanation</th>
                </tr>
              </thead>
              <tbody>
                {selectedClass.comparison.properties.map((prop) => (
                  <tr key={prop.property} style={{ borderBottom: '1px solid #F0F0F0' }}>
                    <td style={{ padding: '6px 10px', fontFamily: 'monospace' }}>{prop.property}</td>
                    <td style={{ padding: '6px 10px', fontFamily: 'monospace' }}>{prop.expected || '-'}</td>
                    <td style={{ padding: '6px 10px', fontFamily: 'monospace' }}>{prop.actual || '-'}</td>
                    <td style={{ padding: '6px 10px' }}>
                      <span style={{
                        padding: '1px 6px',
                        borderRadius: 3,
                        fontSize: 10,
                        fontWeight: 500,
                        ...getStatusStyle(prop.status),
                      }}>
                        {prop.status}
                      </span>
                    </td>
                    <td style={{ padding: '6px 10px', fontSize: 11, color: '#6B7280' }}>{prop.explanation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif', maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>CSS Inspector Compare</h1>
        <button onClick={handleAnalyze} style={{
          padding: '8px 16px',
          background: '#4A90D9',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          cursor: 'pointer',
          fontSize: 13,
        }}>
          Reanalyze
        </button>
      </div>

      <div style={{ marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Search classes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #E5E7EB',
            borderRadius: 6,
            fontSize: 13,
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, fontSize: 12, color: '#6B7280' }}>
        <span>{analysis.elementCount} elements</span>
        <span>{analysis.classCount} classes</span>
        <span>{analysis.viewport.width}×{analysis.viewport.height}</span>
      </div>

      <div>
        {filteredClasses.map((cls) => (
          <div
            key={cls.className}
            onClick={() => handleSelectClass(cls)}
            style={{
              padding: '10px 14px',
              border: '1px solid #E5E7EB',
              borderRadius: 6,
              marginBottom: 6,
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              transition: 'background 0.1s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#F5F7FA')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '')}
          >
            <div>
              <div style={{ fontFamily: 'monospace', fontSize: 13, fontWeight: 500 }}>{cls.className}</div>
              <div style={{ fontSize: 11, color: '#6B7280' }}>{cls.elementCount} elements</div>
            </div>
            {cls.comparison && (
              <span style={{
                fontSize: 11,
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 4,
                background: cls.comparison.summary.compliancePercentage >= 80 ? '#D4EDDA' : '#F8D7DA',
                color: cls.comparison.summary.compliancePercentage >= 80 ? '#28A745' : '#DC3545',
              }}>
                {cls.comparison.summary.compliancePercentage}%
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function getStatusStyle(status: string): React.CSSProperties {
  switch (status) {
    case 'match': return { background: '#D4EDDA', color: '#28A745' };
    case 'equivalent': return { background: '#D1ECF1', color: '#17A2B8' };
    case 'mismatch': return { background: '#F8D7DA', color: '#DC3545' };
    case 'missing': return { background: '#FFF3CD', color: '#856404' };
    case 'overridden': return { background: '#E2E3E5', color: '#6B7280' };
    default: return { background: '#E2E3E5', color: '#9CA3AF' };
  }
}
