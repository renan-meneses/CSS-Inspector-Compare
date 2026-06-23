export class PageMessaging {
  sendMessage(type: string, payload?: unknown): Promise<unknown> {
    return chrome.runtime.sendMessage({ type, payload });
  }

  sendResponse(requestId: string, data: unknown): void {
    chrome.runtime.sendMessage({ type: 'RESPONSE', requestId, data });
  }
}
