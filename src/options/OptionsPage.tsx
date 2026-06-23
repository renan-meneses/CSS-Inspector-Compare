import React, { useEffect, useState } from 'react';
import type { ExtensionSettings } from '../types/settings';
import { DEFAULT_SETTINGS } from '../types/settings';

export function OptionsPage() {
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    chrome.storage.local.get('css-inspector-settings', (data) => {
      const stored = data['css-inspector-settings'] as Partial<ExtensionSettings> | undefined;
      if (stored) {
        setSettings({ ...DEFAULT_SETTINGS, ...stored });
      }
    });
  }, []);

  const handleSave = () => {
    chrome.storage.local.set({ 'css-inspector-settings': settings }, () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  const updateSetting = <K extends keyof ExtensionSettings>(
    key: K,
    value: ExtensionSettings[K],
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="options-container">
      <div className="options-header">
        <h1>CSS Inspector Compare</h1>
        <p>Extension Settings</p>
      </div>

      <div className="options-content">
        <section className="options-section">
          <h2>Inspection</h2>

          <div className="option-row">
            <label>Maximum Elements</label>
            <input
              type="number"
              value={settings.maxElements}
              onChange={(e) => updateSetting('maxElements', parseInt(e.target.value) || 500)}
              min={50}
              max={5000}
              style={{ width: 100 }}
            />
          </div>

          <div className="option-row">
            <label>Include Hidden Elements</label>
            <input
              type="checkbox"
              checked={settings.includeHidden}
              onChange={(e) => updateSetting('includeHidden', e.target.checked)}
            />
          </div>

          <div className="option-row">
            <label>Include Pseudo-elements</label>
            <input
              type="checkbox"
              checked={settings.includePseudoElements}
              onChange={(e) => updateSetting('includePseudoElements', e.target.checked)}
            />
          </div>

          <div className="option-row">
            <label>Include Inherited Properties</label>
            <input
              type="checkbox"
              checked={settings.includeInherited}
              onChange={(e) => updateSetting('includeInherited', e.target.checked)}
            />
          </div>

          <div className="option-row">
            <label>Analyze Only Visible Elements</label>
            <input
              type="checkbox"
              checked={settings.visibleOnly}
              onChange={(e) => updateSetting('visibleOnly', e.target.checked)}
            />
          </div>
        </section>

        <section className="options-section">
          <h2>Comparison</h2>

          <div className="option-row">
            <label>Strict Mode</label>
            <input
              type="checkbox"
              checked={settings.strictMode}
              onChange={(e) => updateSetting('strictMode', e.target.checked)}
            />
          </div>
        </section>

        <section className="options-section">
          <h2>Interface</h2>

          <div className="option-row">
            <label>Automatically Analyze When Opening Panel</label>
            <input
              type="checkbox"
              checked={settings.autoAnalyze}
              onChange={(e) => updateSetting('autoAnalyze', e.target.checked)}
            />
          </div>

          <div className="option-row">
            <label>Enable Element Overlays</label>
            <input
              type="checkbox"
              checked={settings.enableOverlays}
              onChange={(e) => updateSetting('enableOverlays', e.target.checked)}
            />
          </div>

          <div className="option-row">
            <label>Theme</label>
            <select
              value={settings.theme}
              onChange={(e) => updateSetting('theme', e.target.value as ExtensionSettings['theme'])}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
        </section>

        <section className="options-section">
          <h2>Storage</h2>

          <div className="option-row">
            <label>Storage Behavior</label>
            <select
              value={settings.storageBehavior}
              onChange={(e) => updateSetting('storageBehavior', e.target.value as ExtensionSettings['storageBehavior'])}
            >
              <option value="save-automatic">Save Automatically</option>
              <option value="save-manual">Save Manually</option>
              <option value="save-on-exit">Save on Exit</option>
            </select>
          </div>

          <div className="option-row">
            <label>Default Export Format</label>
            <select
              value={settings.exportFormat}
              onChange={(e) => updateSetting('exportFormat', e.target.value as ExtensionSettings['exportFormat'])}
            >
              <option value="json">JSON</option>
              <option value="html">HTML</option>
              <option value="markdown">Markdown</option>
            </select>
          </div>
        </section>

        <section className="options-section">
          <h2>Class Filtering</h2>

          <div className="option-row">
            <label>Generated Class Patterns (one per line)</label>
            <textarea
              value={settings.generatedClassPatterns.join('\n')}
              onChange={(e) => updateSetting('generatedClassPatterns', e.target.value.split('\n').filter(Boolean))}
              rows={4}
              style={{ width: '100%', fontFamily: 'monospace', fontSize: 12 }}
            />
          </div>
        </section>

        <div className="options-actions">
          <button className="btn btn-primary" onClick={handleSave}>
            {saved ? 'Saved!' : 'Save Settings'}
          </button>
          <button className="btn btn-secondary" onClick={handleReset}>
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
}
