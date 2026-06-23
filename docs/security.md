# Security

## Content Security Policy

The extension uses a strict CSP in Manifest V3:
```
"content_security_policy": {
  "extension_pages": "script-src 'self'; object-src 'none'"
}
```

This prevents:
- Inline script execution
- `eval()` and similar functions
- Remote script loading
- Object/plugin injection

## Untrusted Page Data

- Page content (text, class names, etc.) is rendered as text, not HTML
- HTML escaping is used in report generation (`export-html.ts`)
- No `innerHTML` is used with untrusted data
- Text previews are limited to 100 characters

## Message Validation

- All extension messages are validated with Zod schemas
- Unknown message types are rejected
- Malformed payloads are rejected with descriptive errors
- Message handler in `message-router.ts` validates before routing

## Storage Safety

- No sensitive data is stored (passwords, tokens, cookies)
- Storage keys are namespaced with `css-inspector-` prefix
- Storage is local to the browser (not synced)

## Sensitive Data Exclusions

The extension does **not** collect or store:
- Passwords or form values
- Authentication tokens or cookies
- Local storage or session storage from inspected pages
- Credit card numbers or PII
- Complete page HTML

## Permission Minimization

- Uses `activeTab` instead of `<all_urls>` or broad host permissions
- Content scripts are injected only on explicit user action
- No background page access to all tabs

## Report Sanitization

- Exported reports exclude sensitive data
- HTML reports escape all page content
- Markdown reports escape table content
- JSON reports exclude internal IDs and settings
