# Extension Permissions

## Permissions Requested

### activeTab
- **Why required**: Allows the extension to access the currently active tab when the user invokes the extension (via popup, side panel, or keyboard shortcut). This is a temporary permission granted only while the user is interacting with the extension.
- **Where used**: `src/background/message-router.ts`, `src/background/service-worker.ts`
- **Data accessed**: Current tab URL and ability to inject content scripts
- **Why less privileged option insufficient**: We need to interact with the active tab's DOM. No other permission provides this capability without requesting access to all tabs.

### scripting
- **Why required**: Allows injection of content scripts (`content-script.js`) into the active tab to inspect the DOM and extract CSS.
- **Where used**: `src/background/message-router.ts`
- **Data accessed**: The content script has access to the page DOM, which is necessary for analysis.
- **Why less privileged option insufficient**: Manifest V3 requires explicit `scripting` permission to execute scripts in pages.

### storage
- **Why required**: Stores analysis projects and extension settings locally using `chrome.storage.local`.
- **Where used**: `src/background/storage-manager.ts`, `src/lib/storage/`
- **Data accessed**: Analysis data (no sensitive information is stored)
- **Why less privileged option insufficient**: We need persistent storage for analyses.

### sidePanel
- **Why required**: Opens the side panel as the primary analysis interface.
- **Where used**: `src/background/service-worker.ts`, `src/background/message-router.ts`
- **Data accessed**: None directly
- **Why less privileged option insufficient**: Required by the Chrome Side Panel API.

## Host Permissions

We do not request `<all_urls>` or any specific host permissions in the manifest. The extension relies on `activeTab` permission, which grants temporary access only when the user explicitly invokes the extension. This follows the principle of minimal privilege.
