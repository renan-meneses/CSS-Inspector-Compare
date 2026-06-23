import { routeMessage } from './message-router';
import { storageManager } from './storage-manager';
import { isRestrictedPage, getRestrictedReason } from '../lib/browser/browser-api';

async function initialize(): Promise<void> {
  await storageManager.initialize();

  chrome.runtime.onInstalled.addListener(async (details) => {
    if (details.reason === 'install') {
      await chrome.sidePanel.setOptions({
        enabled: true,
        path: 'src/side-panel/index.html',
      });
    }
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    routeMessage(message as import('../types/messages').ExtensionMessage, sender)
      .then(sendResponse)
      .catch((err) => {
        sendResponse({
          success: false,
          error: {
            code: 'UNHANDLED_ERROR',
            message: err instanceof Error ? err.message : 'An unexpected error occurred',
            details: undefined,
            recoverable: false,
          },
        });
      });
    return true;
  });

  chrome.action.onClicked.addListener(async (tab) => {
    if (tab.id && tab.url) {
      if (isRestrictedPage(tab.url)) {
        await chrome.action.setPopup({ tabId: tab.id, popup: '' });
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: (reason: string) => {
            alert(`CSS Inspector Compare\n\nCannot inspect this page:\n${reason}`);
          },
          args: [getRestrictedReason(tab.url)],
        });
        return;
      }

      await chrome.sidePanel.open({ tabId: tab.id });
    }
  });

  chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status === 'loading' && tab.url) {
      if (isRestrictedPage(tab.url)) {
        await chrome.sidePanel.setOptions({
          tabId,
          enabled: false,
        });
      }
    }
  });
}

initialize().catch(console.error);
