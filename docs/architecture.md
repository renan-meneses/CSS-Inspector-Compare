# Architecture

## Overview

CSS Inspector Compare is a browser extension built with Manifest V3 that analyzes web pages, extracts CSS classes and styles, and compares expected CSS against rendered CSS.

## Extension Contexts

### Popup
- Quick actions (analyze, reanalyze, open panel, element picker)
- Small footprint, limited UI

### Side Panel
- Primary analysis interface
- Class list, search, element details
- Expected CSS editor and comparison results
- Requires `sidePanel` permission

### Content Script
- Injected into the active tab on demand
- DOM inspection and CSS extraction
- Element picker and overlay management
- Communication via `chrome.runtime.onMessage`

### Service Worker
- Coordinates messages between all contexts
- Manages extension state and storage
- Handles tab lifecycle events
- Opens side panel

## Data Flow

```
Popup ──► Service Worker ──► Content Script
                │                    │
                ▼                    ▼
          Storage              Analysis Result
                │                    │
                ▼                    ▼
         Side Panel ◄──────── Analysis Data
```

1. User clicks "Analyze" in popup
2. Service worker injects content script into active tab
3. Content script inspects DOM, extracts styles
4. Result sent back to service worker
5. Service worker stores result and opens side panel
6. Side panel displays classes and allows comparison

## Storage Architecture

- `chrome.storage.local` for analysis projects and settings
- Projects stored under `css-inspector-projects` key
- Current analysis stored under `css-inspector-current`
- Settings stored under `css-inspector-settings`

## CSS Comparison Engine

1. Parse expected CSS input into declarations
2. Normalize values (colors, units, font weights)
3. Compare with `getComputedStyle()` values
4. Check property applicability
5. Generate status: match, equivalent, mismatch, missing, etc.
6. Provide diagnostic explanations

## Security

- No remote code execution
- Strict CSP: `script-src 'self'`
- Zod schema validation for all messages
- HTML escaping in report generation
- Minimal permissions (activeTab, scripting, storage, sidePanel)
