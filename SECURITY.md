# Security Policy

## Reporting a vulnerability

Please open a private security advisory or issue in the project repository with
enough detail to reproduce. Do not include real API keys or personal data in
reports.

## Security model

- **No backend.** The extension has no server; there is nothing to attack
  server-side and no developer-side data.
- **Local storage, trusted-context locked.** All data is in
  `chrome.storage.local`, locked via
  `chrome.storage.local.setAccessLevel('TRUSTED_CONTEXTS')` so content scripts
  cannot read it. This is local browser storage, not an encrypted vault.
- **Secrets isolation.** API keys are read only inside the background service
  worker. Content scripts send only a platform id + operation kind and receive
  only formatted results — never a key. Keys are shown as last-4 only, never
  placed in URLs, and redacted from error messages (`redactError`).
- **No remote code.** MV3, no `eval`/`new Function`, no CDN loads. CSP:
  `script-src 'self'; object-src 'self'`. The build fails if `eval` or demo data
  leak into `dist/`.
- **No broad host access.** No `<all_urls>`. Per-site host permissions are
  requested at runtime from a user gesture.
- **No traffic interception.** There is no general fetch/XHR/webRequest listener.
  Only quota-related short label/value text is read from the DOM.

## MAIN-world bridge (disabled)

`src/content/page-bridge.ts` documents a strictly-scoped MAIN-world bridge for
reading first-party quota-only endpoints. It is **disabled** in v0.1.0 (empty
allowlist). If ever enabled it must: match an explicit endpoint allowlist; parse
only quota fields; never read/forward headers, cookies, tokens or chat content;
never log raw responses or persist them; and pass only a validated, minimal
structured message to the isolated content script.

## Supported versions

The latest released version receives fixes.
