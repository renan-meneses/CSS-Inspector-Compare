import React, { useState, useCallback } from 'react';
import { parseCssBlock } from '../lib/css/parse-css';

interface ExpectedCssEditorProps {
  initialCss?: string;
  actualCss?: Record<string, string>;
  onSave: (css: string) => void;
  onCompare: (css: Record<string, string>) => void;
}

export function ExpectedCssEditor({ initialCss, actualCss, onSave, onCompare }: ExpectedCssEditorProps) {
  const [css, setCss] = useState(initialCss || '');
  const [history, setHistory] = useState<string[]>([initialCss || '']);
  const [historyIndex, setHistoryIndex] = useState(0);

  const handleChange = useCallback((value: string) => {
    setCss(value);
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(value);
    if (newHistory.length > 50) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setCss(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setCss(history[historyIndex + 1]);
    }
  };

  const handleFormat = () => {
    const declarations = parseCssBlock(css);
    const formatted = Object.entries(declarations)
      .map(([prop, val]) => `${prop}: ${val};`)
      .join('\n');
    setCss(formatted);
  };

  const handleUseActual = () => {
    if (actualCss) {
      const formatted = Object.entries(actualCss)
        .map(([prop, val]) => `${prop}: ${val};`)
        .join('\n');
      setCss(formatted);
    }
  };

  const handleClear = () => {
    setCss('');
    setHistory(['']);
    setHistoryIndex(0);
  };

  const handleCompare = () => {
    const declarations = parseCssBlock(css);
    onCompare(declarations);
  };

  const handleSave = () => {
    onSave(css);
  };

  return (
    <div className="expected-css-editor">
      <div className="editor-toolbar">
        <button className="btn btn-sm" onClick={handleUndo} title="Undo" disabled={historyIndex <= 0}>↩</button>
        <button className="btn btn-sm" onClick={handleRedo} title="Redo" disabled={historyIndex >= history.length - 1}>↪</button>
        <span className="toolbar-separator" />
        <button className="btn btn-sm" onClick={handleFormat} title="Format CSS">⊞</button>
        <button className="btn btn-sm" onClick={handleClear} title="Clear">✕</button>
        <button className="btn btn-sm" onClick={handleUseActual} title="Use actual CSS">↻</button>
      </div>
      <textarea
        className="css-editor"
        value={css}
        onChange={(e) => handleChange(e.target.value)}
        placeholder=".class-name {&#10;  property: value;&#10;}"
        rows={10}
        spellCheck={false}
      />
      <div className="editor-actions">
        <button className="btn btn-primary" onClick={handleCompare}>Compare</button>
        <button className="btn btn-secondary" onClick={handleSave}>Save</button>
      </div>
    </div>
  );
}
