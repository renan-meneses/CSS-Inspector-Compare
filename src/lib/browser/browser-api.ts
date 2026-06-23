export interface BrowserTab {
  id?: number;
  url?: string;
  title?: string;
}

export interface BrowserStorage {
  get(keys: string | string[] | Record<string, unknown>): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string | string[]): Promise<void>;
  clear(): Promise<void>;
}

export interface BrowserRuntime {
  sendMessage(message: unknown): Promise<unknown>;
  onMessage: {
    addListener(callback: (message: unknown, sender: unknown, sendResponse: (response?: unknown) => void) => void): void;
    removeListener(callback: (message: unknown, sender: unknown, sendResponse: (response?: unknown) => void) => void): void;
  };
}

export interface BrowserTabs {
  query(queryInfo: { active?: boolean; currentWindow?: boolean }): Promise<BrowserTab[]>;
  sendMessage(tabId: number, message: unknown): Promise<unknown>;
}

export interface BrowserScripting {
  executeScript(injection: {
    target: { tabId: number };
    files?: string[];
    func?: (...args: unknown[]) => unknown;
    args?: unknown[];
  }): Promise<unknown[]>;
  insertCSS(injection: {
    target: { tabId: number };
    files?: string[];
    css?: string;
  }): Promise<void>;
}

export interface BrowserSidePanel {
  open(options?: { tabId?: number }): Promise<void>;
  setOptions(options: { tabId?: number; path?: string; enabled?: boolean }): Promise<void>;
}

export interface BrowserApi {
  storage: BrowserStorage;
  runtime: BrowserRuntime;
  tabs: BrowserTabs;
  scripting: BrowserScripting;
  sidePanel: BrowserSidePanel;
}

let browserApi: BrowserApi | null = null;

export function getBrowserApi(): BrowserApi {
  if (browserApi) return browserApi;

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
    browserApi = {
      storage: {
        get: (keys) => new Promise((resolve) => chrome.storage.local.get(keys, resolve)),
        set: (items) => new Promise((resolve) => chrome.storage.local.set(items, resolve)),
        remove: (keys) => new Promise((resolve) => chrome.storage.local.remove(keys, resolve)),
        clear: () => new Promise((resolve) => chrome.storage.local.clear(resolve)),
      },
      runtime: {
        sendMessage: (message) => chrome.runtime.sendMessage(message),
        onMessage: {
          addListener: (callback) => chrome.runtime.onMessage.addListener(callback),
          removeListener: (callback) => chrome.runtime.onMessage.removeListener(callback),
        },
      },
      tabs: {
        query: (queryInfo) => chrome.tabs.query(queryInfo),
        sendMessage: (tabId, message) => chrome.tabs.sendMessage(tabId, message),
      },
      scripting: {
        executeScript: (injection) => chrome.scripting.executeScript(injection as Parameters<typeof chrome.scripting.executeScript>[0]),
        insertCSS: (injection) => chrome.scripting.insertCSS(injection as Parameters<typeof chrome.scripting.insertCSS>[0]),
      },
      sidePanel: {
        open: (options) => (chrome.sidePanel as { open: (opts: { tabId?: number }) => Promise<void> }).open(options || {}),
        setOptions: (options) => chrome.sidePanel.setOptions(options as chrome.sidePanel.PanelOptions),
      },
    };
    return browserApi!;
  }

  throw new Error('Browser API not available');
}

export function isRestrictedPage(url?: string): boolean {
  if (!url) return true;

  const restrictedPatterns = [
    'chrome://',
    'chrome-extension://',
    'edge://',
    'about:',
    'file://',
    'view-source:',
    'data:',
    'devtools://',
    'brave://',
  ];

  return restrictedPatterns.some((pattern) => url.startsWith(pattern));
}

export function getRestrictedReason(url?: string): string {
  if (!url) return 'No URL detected.';
  if (url.startsWith('chrome://')) return 'Chrome internal pages cannot be inspected.';
  if (url.startsWith('edge://')) return 'Edge internal pages cannot be inspected.';
  if (url.startsWith('chrome-extension://')) return 'Other extension pages cannot be inspected.';
  if (url.startsWith('about:')) return 'About pages cannot be inspected.';
  if (url.startsWith('file://')) return 'File URLs require explicit permission.';
  if (url.startsWith('view-source:')) return 'Source view pages cannot be inspected.';
  return 'This page cannot be inspected by the extension.';
}
