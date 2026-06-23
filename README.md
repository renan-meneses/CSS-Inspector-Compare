# CSS Inspector Compare

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-34A853)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Build](https://img.shields.io/github/actions/workflow/status/OWNER/REPOSITORY/ci.yml?branch=main&label=build)
![Tests](https://img.shields.io/github/actions/workflow/status/OWNER/REPOSITORY/tests.yml?branch=main&label=tests)
![Coverage](https://img.shields.io/codecov/c/github/OWNER/REPOSITORY)
![CodeQL](https://img.shields.io/github/actions/workflow/status/OWNER/REPOSITORY/codeql.yml?branch=main&label=CodeQL)
![License](https://img.shields.io/github/license/OWNER/REPOSITORY)
![Version](https://img.shields.io/github/package-json/v/OWNER/REPOSITORY)
![Last Commit](https://img.shields.io/github/last-commit/OWNER/REPOSITORY)
![Issues](https://img.shields.io/github/issues/OWNER/REPOSITORY)
![Pull Requests](https://img.shields.io/github/issues-pr/OWNER/REPOSITORY)
![Stars](https://img.shields.io/github/stars/OWNER/REPOSITORY)

> A browser extension that analyzes web pages, extracts CSS classes and styles, and compares expected CSS against rendered CSS. Supports Chrome, Edge, and Chromium-based browsers with Manifest V3.

## Table of Contents

- [Features](#features)
- [Supported Browsers](#supported-browsers)
- [Technology Stack](#technology-stack)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Extension Permissions](#extension-permissions)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Development Setup](#development-setup)
- [Loading the Extension](#loading-the-extension)
  - [Google Chrome](#google-chrome)
  - [Microsoft Edge](#microsoft-edge)
- [Build Instructions](#build-instructions)
- [Package Generation](#package-generation)
- [How Page Analysis Works](#how-page-analysis-works)
- [How to Use the Element Picker](#how-to-use-the-element-picker)
- [How to Enter Expected CSS](#how-to-enter-expected-css)
- [CSS Comparison Statuses](#css-comparison-statuses)
- [Storage Behavior](#storage-behavior)
- [Export Formats](#export-formats)
- [Security Considerations](#security-considerations)
- [Known Browser Restrictions](#known-browser-restrictions)
- [Testing](#testing)
- [Continuous Integration](#continuous-integration)
- [Troubleshooting](#troubleshooting)
- [Contribution Guidelines](#contribution-guidelines)
- [Roadmap](#roadmap)
- [License](#license)
- [Maintainer](#maintainer)

## Features

- **Page Analysis**: Inspect any web page's DOM, extracting visible elements, CSS classes, and computed styles
- **CSS Extraction**: Extract declared CSS rules from same-origin stylesheets, inline styles, and `<style>` tags
- **Cross-Origin Handling**: Gracefully handles inaccessible cross-origin stylesheets
- **Class Grouping**: Groups elements by CSS class with common and conflicting computed styles
- **Expected CSS Editor**: Enter expected CSS for any class and compare against rendered values
- **Visual Comparison Table**: Clear status indicators for match, equivalent, mismatch, missing, overridden, and unexpected properties
- **Diagnostic Explanations**: Understand why properties don't match with detailed explanations
- **Element Picker**: Interactive element selection similar to browser DevTools
- **Page Overlays**: Visual highlights for selected elements with dimension tooltips
- **Search & Filters**: Search classes, selectors, and tags with multiple filter options
- **Save & Export**: Save analyses locally, export as JSON, HTML, or Markdown reports
- **Responsive Inspection**: Save analyses at different viewport sizes for comparison
- **Strict Mode**: Optional strict mode that flags unexpected CSS properties

## Supported Browsers

- Google Chrome (Manifest V3)
- Microsoft Edge (Manifest V3)
- Any Chromium-based browser (Brave, Opera, Vivaldi, etc.)

Firefox support is planned for a future release through a browser API abstraction layer.

## Technology Stack

- **Frontend**: React 19, TypeScript 5, Vite 7
- **Extension**: Chrome Extensions Manifest V3
- **CSS**: SCSS Modules, CSS Variables
- **State**: Chrome Storage API, React hooks
- **Validation**: Zod schemas
- **Testing**: Vitest (unit/integration), Playwright (e2e)
- **Code Quality**: ESLint, Prettier, TypeScript strict mode

## Architecture Overview

```
┌──────────┐    ┌────────────────┐    ┌──────────────┐
│  Popup   │───►│Service Worker  │◄───│  Side Panel  │
└──────────┘    └───────┬────────┘    └──────────────┘
                        │
                   ┌────▼───────┐
                   │   Storage  │
                   │  (chrome.  │
                   │  storage)  │
                   └────────────┘
                        │
                   ┌────▼───────┐
                   │  Content   │
                   │  Script    │
                   │            │
                   │  ┌─────────┤
                   │  │  DOM    │
                   │  │Inspector│
                   │  ├─────────┤
                   │  │  CSS    │
                   │  │Extractor│
                   │  ├─────────┤
                   │  │Element  │
                   │  │ Picker  │
                   │  ├─────────┤
                   │  │ Overlay │
                   │  │Manager  │
                   └──┴─────────┘
```

- **Popup**: Quick actions and analysis trigger
- **Side Panel** *(primary interface)*: Class list, editor, comparison, and export
- **Content Script**: DOM inspection, CSS extraction, element picker, overlays
- **Service Worker**: Message routing, storage management, extension lifecycle

## Project Structure

```
css-inspector-compare/
├── public/icons/              # Extension icons (16, 32, 48, 128)
├── src/
│   ├── background/            # Service worker & message router
│   ├── content/               # Content script (DOM inspector, CSS extractor, picker, overlays)
│   ├── popup/                 # Extension popup UI
│   ├── side-panel/            # Side panel UI (primary interface)
│   ├── options/               # Options/settings page
│   ├── pages/inspector/       # Fallback inspector page
│   ├── components/            # Shared React components
│   ├── lib/
│   │   ├── css/               # CSS parser, normalizer, comparator
│   │   ├── browser/           # Browser API abstraction
│   │   ├── storage/           # Analysis and settings repositories
│   │   ├── export/            # JSON, HTML, Markdown export
│   │   └── validation/        # Zod schemas
│   ├── types/                 # TypeScript type definitions
│   └── styles/                # SCSS variables and global styles
├── tests/
│   ├── unit/                  # Unit tests
│   ├── integration/           # Integration tests
│   ├── e2e/                   # Playwright end-to-end tests
│   └── fixtures/              # Test fixture pages
├── scripts/                   # Build and packaging scripts
├── docs/                      # Documentation
└── .github/workflows/         # CI/CD pipelines
```

## Extension Permissions

The extension requests only the minimum permissions required:

| Permission | Purpose |
|-----------|---------|
| `activeTab` | Access the active tab when user invokes the extension |
| `scripting` | Inject content script for DOM analysis |
| `storage` | Save analyses and settings locally |
| `sidePanel` | Open the side panel interface |

See [docs/extension-permissions.md](docs/extension-permissions.md) for detailed justification.

No `<all_urls>` or broad host permissions are requested.

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Google Chrome, Microsoft Edge, or any Chromium browser

## Installation

```bash
# Clone the repository
git clone https://github.com/OWNER/css-inspector-compare.git
cd css-inspector-compare

# Install dependencies
npm install
```

## Development Setup

```bash
# Start development build with watch mode
npm run dev

# Run type checking
npx tsc --noEmit

# Run linting
npm run lint

# Format code
npm run format
```

## Loading the Extension

### Google Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode** (toggle in top-right)
3. Click **Load unpacked**
4. Select the generated `dist/` directory
5. Pin the extension to the browser toolbar
6. Open a regular web page (e.g., `https://example.com`)
7. Click the extension icon and select **Analyze current page**

### Microsoft Edge

1. Open `edge://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the generated `dist/` directory

## Build Instructions

```bash
# Validate manifest
npm run validate:manifest

# Type checking
npx tsc --noEmit

# Production build
npm run build
```

The build output is placed in the `dist/` directory.

## Package Generation

```bash
# Generate a ZIP file for distribution
npm run package
```

The packaged extension is created at:

```
release/css-inspector-compare-v1.0.0.zip
```

## How Page Analysis Works

1. Click the extension icon and select **Analyze current page**
2. The service worker validates the tab is inspectable (not `chrome://`, `edge://`, etc.)
3. Content script is injected into the page
4. DOM traversal extracts elements with visible styles
5. Computed styles are read via `window.getComputedStyle(element)`
6. Declared CSS rules are extracted from accessible stylesheets
7. Elements are grouped by CSS class
8. Conflicting computed styles are identified
9. Results are stored and displayed in the side panel

### What gets extracted:

- Visible DOM elements with their classes, attributes, and dimensions
- Computed CSS values for each element
- Declared CSS rules from same-origin stylesheets
- Inline styles and `<style>` tag content
- Media query contexts when available
- Cross-origin stylesheets (marked as inaccessible)

## How to Use the Element Picker

1. Click **Select Element Manually** in the popup
2. The cursor changes to a crosshair on the page
3. Hover over elements to see a tooltip with tag, classes, and dimensions
4. Click an element to select it
5. The element is highlighted and sent to the side panel
6. Press **Escape** to cancel selection mode

## How to Enter Expected CSS

1. Select a class from the class list in the side panel
2. Enter your expected CSS in the editor. Both formats are accepted:

Full CSS rule:

```css
.card {
  width: 320px;
  padding: 16px;
  border-radius: 8px;
}
```

Declaration-only:

```css
width: 320px;
padding: 16px;
border-radius: 8px;
```

3. Click **Compare** to run the comparison
4. View results in the comparison table
5. Click **Save** to persist the expected CSS

## CSS Comparison Statuses

| Status | Icon | Meaning |
|--------|------|---------|
| **match** | ✓ | Expected and actual values are equal after normalization |
| **equivalent** | ≈ | Values are semantically equivalent (e.g., `#fff` and `rgb(255,255,255)`) |
| **mismatch** | ✗ | Values differ |
| **missing** | ○ | Expected property not found in computed styles |
| **unexpected** | ! | Computed property not in expected CSS (strict mode only) |
| **overridden** | ⊘ | Declaration exists but a higher-specificity rule wins |
| **not-applicable** | — | Property does not apply to this element type/state |
| **unavailable** | ? | Could not inspect the declaration source |

## Storage Behavior

- Analyses are stored in `chrome.storage.local` under `css-inspector-projects`
- Current analysis is stored under `css-inspector-current`
- Settings are stored under `css-inspector-settings`
- Storage behavior can be configured in options:
  - **Save Automatically**: Save after each analysis
  - **Save Manually**: Only save when user clicks save
  - **Save on Exit**: Save when the panel is closed

## Export Formats

### JSON
Complete structured data with all inspection details, suitable for programmatic processing.

### HTML
Formatted report with summary cards and comparison tables, suitable for sharing.

### Markdown
Clean text report with tables, suitable for documentation or commit messages.

## Security Considerations

See [docs/security.md](docs/security.md) for full security documentation.

- No remote code execution
- Strict Content Security Policy (`script-src 'self'`)
- All messages validated with Zod schemas
- Page content rendered as text (no innerHTML with untrusted data)
- HTML escaping in reports
- No sensitive data collection (passwords, tokens, cookies, etc.)
- Minimal permissions (no `<all_urls>`)

## Known Browser Restrictions

- **Restricted pages**: `chrome://`, `edge://`, `about:`, and extension pages cannot be inspected
- **Cross-origin stylesheets**: CSS rules from cross-origin stylesheets are inaccessible due to browser security; the extension warns about this limitation
- **File URLs**: Require explicit file permission to be enabled in extension settings
- **Service worker lifecycle**: The extension service worker may be terminated when inactive; analyses are restored from storage on wake

## Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# With coverage
npm run test:coverage

# End-to-end tests (requires Playwright)
npm run test:e2e
```

### Unit Tests

Located in `tests/unit/`. Tests cover:

- CSS parsing, normalization, comparison, expansion, specificity
- Color and unit normalization
- Message and settings validation
- Storage repository operations
- Export sanitization

### Integration Tests

Located in `tests/integration/`. Tests cover:

- Full comparison pipeline
- Multiple element class grouping
- Cross-origin stylesheet handling

### End-to-End Tests

Located in `tests/e2e/`. Tests use Playwright to verify:

- Extension loads correctly
- Content script injection
- Basic analysis workflow

## Continuous Integration

The project includes four GitHub Actions workflows:

| Workflow | Description |
|----------|-------------|
| **CI** | Lint, type-check, test, and build on push/PR to main |
| **Tests** | Run unit, integration, and e2e tests with coverage |
| **CodeQL** | Security analysis for JavaScript/TypeScript |
| **Release** | Build and package on version tag push |

## Troubleshooting

### "Cannot inspect this page"

The extension cannot inspect browser internal pages (`chrome://`, `edge://`), extension pages, or blank tabs. Open a regular web page first.

### No classes found

Ensure the page has finished loading. Try clicking **Reanalyze**. Some pages may use dynamic class names that can be configured in options.

### "Some stylesheets are inaccessible"

Cross-origin stylesheets (e.g., from CDNs) cannot have their rules read due to CORS. The extension still reads computed styles via `getComputedStyle()`.

### Analysis takes too long

Large pages with many elements may take longer. Reduce the maximum element limit in options (default: 500).

### Side panel doesn't open

Ensure the browser supports the Side Panel API (Chrome 114+). The fallback Inspector page is available at the extension options page.

## Contribution Guidelines

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please ensure:
- All tests pass (`npm test`)
- Code is formatted (`npm run format`)
- Lint shows no errors (`npm run lint`)
- TypeScript compiles without errors (`npx tsc --noEmit`)
- New features include tests

## Roadmap

- [ ] Firefox support via browser API abstraction
- [ ] Dark theme
- [ ] Keyboard shortcuts
- [ ] CSS variable inspection
- [ ] Animation/inheritance visualization
- [ ] Accessibility audit integration
- [ ] Visual diff (screenshot comparison)
- [ ] CSS modules support
- [ ] Internationalization (i18n)

## License

[MIT](LICENSE)

## Maintainer

CSS Inspector Compare is maintained by the project contributors.

Replace `OWNER` and `REPOSITORY` in the badge URLs with your actual GitHub repository values.
