import type { ExtensionMessage, MessageResponse } from '../types/messages';
import { validateMessage } from '../lib/validation/message-schemas';
import { analysisRepository } from '../lib/storage/analysis-repository';
import { isRestrictedPage, getRestrictedReason } from '../lib/browser/browser-api';

type PayloadMessage = ExtensionMessage & { payload: Record<string, unknown> };

function getPayload(msg: ExtensionMessage): Record<string, unknown> {
  return 'payload' in msg ? (msg as PayloadMessage).payload : {};
}

type MessageHandler = (
  message: ExtensionMessage,
  sender: chrome.runtime.MessageSender,
) => Promise<MessageResponse>;

const handlers: Map<string, MessageHandler> = new Map();

export function registerHandler(type: string, handler: MessageHandler): void {
  handlers.set(type, handler);
}

export async function routeMessage(
  message: ExtensionMessage,
  sender: chrome.runtime.MessageSender,
): Promise<MessageResponse> {
  const payload = getPayload(message);
  const validation = validateMessage(message.type, payload);
  if (!validation.success) {
    return {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: validation.error,
        details: undefined,
        recoverable: true,
      },
    };
  }

  const handler = handlers.get(message.type);
  if (handler) {
    return handler(message, sender);
  }

  switch (message.type) {
    case 'ANALYZE_PAGE':
      return handleAnalyzePage(message, sender);
    case 'START_ELEMENT_PICKER':
      return handleStartElementPicker();
    case 'STOP_ELEMENT_PICKER':
      return handleStopElementPicker(sender);
    case 'HIGHLIGHT_ELEMENT':
      return handleHighlightElement(payload, sender);
    case 'CLEAR_HIGHLIGHT':
      return handleClearHighlight(sender);
    case 'TOGGLE_OVERLAYS':
      return handleToggleOverlays();
    case 'SAVE_EXPECTED_CSS':
      return handleSaveExpectedCss(payload);
    case 'COMPARE_CSS':
      return handleCompareCss();
    case 'LOAD_ANALYSIS':
      return handleLoadAnalysis(payload);
    case 'SAVE_ANALYSIS':
      return handleSaveAnalysis(payload);
    case 'EXPORT_REPORT':
      return handleExportReport(payload);
    case 'GET_ANALYSIS_STATE':
      return handleGetAnalysisState();
    case 'OPEN_SIDE_PANEL':
      return handleOpenSidePanel();
    default:
      return {
        success: false,
        error: {
          code: 'UNKNOWN_MESSAGE',
          message: `Unknown message type: ${message.type}`,
          details: undefined,
          recoverable: true,
        },
      };
  }
}

async function handleAnalyzePage(
  message: ExtensionMessage,
  _sender: chrome.runtime.MessageSender,
): Promise<MessageResponse> {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];

    if (!tab?.id || !tab?.url) {
      return {
        success: false,
        error: {
          code: 'NO_ACTIVE_TAB',
          message: 'No active tab found.',
          details: undefined,
          recoverable: true,
        },
      };
    }

    if (isRestrictedPage(tab.url)) {
      return {
        success: false,
        error: {
          code: 'RESTRICTED_PAGE',
          message: getRestrictedReason(tab.url),
          details: undefined,
          recoverable: true,
        },
      };
    }

    const payload = getPayload(message);

    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content-script.js'],
    });

    const response = await chrome.tabs.sendMessage(tab.id, {
      type: 'ANALYZE_PAGE',
      payload,
    });

    return { success: true, data: response };
  } catch (err) {
    return {
      success: false,
      error: {
        code: 'ANALYSIS_FAILED',
        message: err instanceof Error ? err.message : 'Failed to analyze page',
        details: undefined,
        recoverable: false,
      },
    };
  }
}

async function handleStartElementPicker(): Promise<MessageResponse> {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const tabId = tabs[0]?.id;
  if (!tabId) {
    return { success: false, error: { code: 'NO_TAB', message: 'No tab', details: undefined, recoverable: true } };
  }
  try {
    await chrome.tabs.sendMessage(tabId, { type: 'START_ELEMENT_PICKER' });
    return { success: true };
  } catch {
    return { success: false, error: { code: 'PICKER_FAILED', message: 'Could not start element picker', details: undefined, recoverable: true } };
  }
}

async function handleStopElementPicker(sender: chrome.runtime.MessageSender): Promise<MessageResponse> {
  const tabId = sender.tab?.id;
  if (!tabId) {
    return { success: false, error: { code: 'NO_TAB', message: 'No tab', details: undefined, recoverable: true } };
  }
  try {
    await chrome.tabs.sendMessage(tabId, { type: 'STOP_ELEMENT_PICKER' });
    return { success: true };
  } catch {
    return { success: false, error: { code: 'PICKER_FAILED', message: 'Could not stop element picker', details: undefined, recoverable: true } };
  }
}

async function handleHighlightElement(payload: Record<string, unknown>, sender: chrome.runtime.MessageSender): Promise<MessageResponse> {
  const tabId = sender.tab?.id;
  if (!tabId) return { success: false, error: { code: 'NO_TAB', message: 'No tab', details: undefined, recoverable: true } };
  try {
    await chrome.tabs.sendMessage(tabId, {
      type: 'HIGHLIGHT_ELEMENT',
      payload,
    });
    return { success: true };
  } catch {
    return { success: false, error: { code: 'HIGHLIGHT_FAILED', message: 'Could not highlight element', details: undefined, recoverable: true } };
  }
}

async function handleClearHighlight(sender: chrome.runtime.MessageSender): Promise<MessageResponse> {
  const tabId = sender.tab?.id;
  if (!tabId) return { success: false, error: { code: 'NO_TAB', message: 'No tab', details: undefined, recoverable: true } };
  try {
    await chrome.tabs.sendMessage(tabId, { type: 'CLEAR_HIGHLIGHT' });
    return { success: true };
  } catch {
    return { success: false, error: { code: 'CLEAR_FAILED', message: 'Could not clear highlight', details: undefined, recoverable: true } };
  }
}

async function handleToggleOverlays(): Promise<MessageResponse> {
  return { success: true };
}

async function handleSaveExpectedCss(payload: Record<string, unknown>): Promise<MessageResponse> {
  try {
    const { className, css } = payload as { className: string; css: string };
    const current = await analysisRepository.getCurrentAnalysis();
    if (current) {
      current.expectedCssByClass[className] = css;
      current.updatedAt = new Date().toISOString();
      await analysisRepository.saveProject(current);
      await analysisRepository.setCurrentAnalysis(current);
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: {
        code: 'SAVE_FAILED',
        message: 'Could not save expected CSS',
        details: err instanceof Error ? err.message : undefined,
        recoverable: true,
      },
    };
  }
}

async function handleCompareCss(): Promise<MessageResponse> {
  return { success: true };
}

async function handleLoadAnalysis(payload: Record<string, unknown>): Promise<MessageResponse> {
  try {
    const { projectId } = payload as { projectId: string };
    const project = await analysisRepository.getProject(projectId);
    if (project) {
      await analysisRepository.setCurrentAnalysis(project);
      return { success: true, data: project };
    }
    return { success: false, error: { code: 'NOT_FOUND', message: 'Analysis not found', details: undefined, recoverable: true } };
  } catch (err) {
    return { success: false, error: { code: 'LOAD_FAILED', message: 'Could not load analysis', details: err instanceof Error ? err.message : undefined, recoverable: true } };
  }
}

async function handleSaveAnalysis(payload: Record<string, unknown>): Promise<MessageResponse> {
  try {
    const { name } = payload as { name?: string };
    const current = await analysisRepository.getCurrentAnalysis();
    if (current) {
      if (name) current.name = name;
      current.updatedAt = new Date().toISOString();
      await analysisRepository.saveProject(current);
      return { success: true, data: current };
    }
    return { success: false, error: { code: 'NO_DATA', message: 'No current analysis to save', details: undefined, recoverable: true } };
  } catch (err) {
    return { success: false, error: { code: 'SAVE_FAILED', message: 'Could not save analysis', details: err instanceof Error ? err.message : undefined, recoverable: true } };
  }
}

async function handleExportReport(payload: Record<string, unknown>): Promise<MessageResponse> {
  try {
    const { format, projectId } = payload as { format: 'json' | 'html' | 'markdown'; projectId: string };
    const project = await analysisRepository.getProject(projectId);
    if (!project) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Project not found', details: undefined, recoverable: true } };
    }

    let content: string;
    let mimeType: string;
    let extension: string;

    switch (format) {
      case 'json': {
        const { exportAsJson } = await import('../lib/export/export-json');
        content = exportAsJson(project);
        mimeType = 'application/json';
        extension = 'json';
        break;
      }
      case 'html': {
        const { exportAsHtml } = await import('../lib/export/export-html');
        content = exportAsHtml(project);
        mimeType = 'text/html';
        extension = 'html';
        break;
      }
      case 'markdown': {
        const { exportAsMarkdown } = await import('../lib/export/export-markdown');
        content = exportAsMarkdown(project);
        mimeType = 'text/markdown';
        extension = 'md';
        break;
      }
    }

    const dataUrl = `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`;
    const filename = `${project.name || 'css-inspector-report'}.${extension}`;

    const tab = await chrome.tabs.create({
      url: dataUrl,
    });

    await chrome.scripting.executeScript({
      target: { tabId: tab.id! },
      func: (fname: string) => {
        const link = document.createElement('a');
        link.download = fname;
        link.click();
      },
      args: [filename],
    });

    return { success: true, data: { filename } };
  } catch (err) {
    return { success: false, error: { code: 'EXPORT_FAILED', message: 'Export failed', details: err instanceof Error ? err.message : undefined, recoverable: true } };
  }
}

async function handleGetAnalysisState(): Promise<MessageResponse> {
  try {
    const current = await analysisRepository.getCurrentAnalysis();
    return { success: true, data: current };
  } catch {
    return { success: false, error: { code: 'STATE_FAILED', message: 'Could not get analysis state', details: undefined, recoverable: true } };
  }
}

async function handleOpenSidePanel(): Promise<MessageResponse> {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]?.id) {
      await chrome.sidePanel.open({ tabId: tabs[0].id });
    }
    return { success: true };
  } catch {
    return { success: false, error: { code: 'SIDEPANEL_FAILED', message: 'Could not open side panel', details: undefined, recoverable: true } };
  }
}
