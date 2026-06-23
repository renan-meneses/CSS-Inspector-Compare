import React, { useEffect, useState } from 'react';

interface PopupState {
  canAnalyze: boolean;
  isAnalyzing: boolean;
  hasAnalysis: boolean;
  overlaysEnabled: boolean;
  currentUrl: string;
}

export function Popup() {
  const [state, setState] = useState<PopupState>({
    canAnalyze: false,
    isAnalyzing: false,
    hasAnalysis: false,
    overlaysEnabled: true,
    currentUrl: '',
  });

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (tab?.url) {
        const restricted = tab.url.startsWith('chrome://') ||
          tab.url.startsWith('edge://') ||
          tab.url.startsWith('chrome-extension://');
        setState((s) => ({ ...s, canAnalyze: !restricted, currentUrl: tab.url || '' }));
      }
    });

    chrome.runtime.sendMessage({ type: 'GET_ANALYSIS_STATE' }, (response) => {
      if (response?.success && response.data) {
        setState((s) => ({ ...s, hasAnalysis: true }));
      }
    });
  }, []);

  const handleAnalyze = async () => {
    setState((s) => ({ ...s, isAnalyzing: true }));
    try {
      const response = await chrome.runtime.sendMessage({ type: 'ANALYZE_PAGE' });
      if (response?.success) {
        setState((s) => ({ ...s, hasAnalysis: true }));
        chrome.runtime.sendMessage({ type: 'OPEN_SIDE_PANEL' });
        window.close();
      }
    } catch (err) {
      console.error('Analysis failed:', err);
    } finally {
      setState((s) => ({ ...s, isAnalyzing: false }));
    }
  };

  const handleOpenPanel = () => {
    chrome.runtime.sendMessage({ type: 'OPEN_SIDE_PANEL' });
    window.close();
  };

  const handleOpenOptions = () => {
    chrome.runtime.openOptionsPage();
  };

  const handleStartElementPicker = () => {
    chrome.runtime.sendMessage({ type: 'START_ELEMENT_PICKER' });
    window.close();
  };

  const handleToggleOverlays = () => {
    const newEnabled = !state.overlaysEnabled;
    setState((s) => ({ ...s, overlaysEnabled: newEnabled }));
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: 'TOGGLE_OVERLAYS',
          payload: { enabled: newEnabled },
        });
      }
    });
  };

  const handleClearAnalysis = () => {
    chrome.storage.local.remove('css-inspector-current', () => {
      setState((s) => ({ ...s, hasAnalysis: false }));
    });
  };

  return (
    <div style={{
      width: 300,
      padding: 16,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      color: '#1A1A2E',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16,
        paddingBottom: 12,
        borderBottom: '1px solid #E5E7EB',
      }}>
        <div style={{
          width: 32,
          height: 32,
          borderRadius: 6,
          background: 'linear-gradient(135deg, #4A90D9, #357ABD)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: 16,
          fontWeight: 'bold',
        }}>C</div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>CSS Inspector Compare</div>
          <div style={{ fontSize: 11, color: '#6B7280' }}>Extension v1.0.0</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button
          onClick={handleAnalyze}
          disabled={!state.canAnalyze || state.isAnalyzing}
          style={{
            padding: '10px 16px',
            borderRadius: 6,
            border: 'none',
            background: state.canAnalyze ? '#4A90D9' : '#E5E7EB',
            color: state.canAnalyze ? '#fff' : '#9CA3AF',
            fontWeight: 500,
            fontSize: 13,
            cursor: state.canAnalyze ? 'pointer' : 'not-allowed',
            transition: 'background 0.15s',
          }}
        >
          {state.isAnalyzing ? 'Analyzing...' : state.hasAnalysis ? 'Reanalyze Page' : 'Analyze Current Page'}
        </button>

        <button
          onClick={handleOpenPanel}
          style={{
            padding: '10px 16px',
            borderRadius: 6,
            border: '1px solid #E5E7EB',
            background: '#fff',
            color: '#1A1A2E',
            fontWeight: 500,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          Open Inspection Panel
        </button>

        <button
          onClick={handleStartElementPicker}
          style={{
            padding: '10px 16px',
            borderRadius: 6,
            border: '1px solid #E5E7EB',
            background: '#fff',
            color: '#1A1A2E',
            fontWeight: 500,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          Select Element Manually
        </button>

        {state.hasAnalysis && (
          <>
            <button
              onClick={handleToggleOverlays}
              style={{
                padding: '10px 16px',
                borderRadius: 6,
                border: '1px solid #E5E7EB',
                background: state.overlaysEnabled ? '#E8F0FE' : '#fff',
                color: '#1A1A2E',
                fontWeight: 500,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              {state.overlaysEnabled ? 'Disable Page Overlays' : 'Enable Page Overlays'}
            </button>

            <button
              onClick={handleClearAnalysis}
              style={{
                padding: '10px 16px',
                borderRadius: 6,
                border: '1px solid #DC3545',
                background: '#fff',
                color: '#DC3545',
                fontWeight: 500,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Clear Current Analysis
            </button>
          </>
        )}
      </div>

      {!state.canAnalyze && state.currentUrl && (
        <div style={{
          marginTop: 12,
          padding: 8,
          background: '#FFF3CD',
          borderRadius: 6,
          fontSize: 11,
          color: '#856404',
        }}>
          This page cannot be inspected by the extension.
        </div>
      )}

      <div style={{
        marginTop: 16,
        paddingTop: 12,
        borderTop: '1px solid #E5E7EB',
        display: 'flex',
        justifyContent: 'center',
      }}>
        <button
          onClick={handleOpenOptions}
          style={{
            fontSize: 12,
            color: '#6B7280',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px 8px',
          }}
        >
          Settings
        </button>
      </div>
    </div>
  );
}
