import { getBrowserApi } from './browser-api';

export const browser = getBrowserApi();

export function getActiveTab() {
  return browser.tabs.query({ active: true, currentWindow: true });
}

export function sendMessageToTab(tabId: number, message: unknown) {
  return browser.tabs.sendMessage(tabId, message);
}

export function sendRuntimeMessage(message: unknown) {
  return browser.runtime.sendMessage(message);
}

export function executeScript(tabId: number, func: (...args: unknown[]) => unknown, args?: unknown[]) {
  return browser.scripting.executeScript({
    target: { tabId },
    func,
    args,
  });
}

export function insertCSS(tabId: number, css: string) {
  return browser.scripting.insertCSS({
    target: { tabId },
    css,
  });
}

export async function openSidePanel(tabId?: number) {
  await browser.sidePanel.open(tabId ? { tabId } : undefined);
  await browser.sidePanel.setOptions({
    tabId,
    enabled: true,
  });
}
