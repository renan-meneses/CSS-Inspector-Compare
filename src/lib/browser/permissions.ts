export async function checkActiveTabPermission(): Promise<boolean> {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tabs[0]?.id) return false;
    return true;
  } catch {
    return false;
  }
}

export async function requestHostPermission(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    chrome.permissions.request(
      {
        origins: [url],
      },
      (granted) => {
        resolve(granted);
      },
    );
  });
}

export function hasHostPermission(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    chrome.permissions.contains(
      {
        origins: [url],
      },
      (result) => {
        resolve(result);
      },
    );
  });
}
