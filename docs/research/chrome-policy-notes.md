# Chrome Web Store & MV3 Policy Notes

Last verified: **2026-07-27**. Sources are Chrome for Developers and the Chrome
Web Store program policies.

## Manifest V3

- Manifest V3 is required for new Chrome Web Store items. This extension is MV3
  (`manifest_version: 3`) with a service-worker background
  (`background.service_worker`, `type: module`).
- **No remotely hosted code.** All JS/CSS/fonts/assets are bundled in the
  package. No CDN loads, no `eval`, no `new Function`. CSP for extension pages is
  `script-src 'self'; object-src 'self'`. A build-time scan
  (`scripts/check-no-demo.mjs --dist`) fails the build if `eval`/`new Function`
  or demo data appear in `dist/`.
  - Source: https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code

## Permissions (least privilege, single purpose)

- **Single purpose**: surface AI subscription quota and API usage inside the AI
  sites the user already uses. Every permission maps to that purpose.
- Install-time permissions: `storage`, `scripting`, `activeTab` only.
- **No broad host permission.** We do **not** request `<all_urls>`. Each site's
  host access is in `optional_host_permissions` and requested at runtime, per
  platform, from a user gesture via `chrome.permissions.request`.
  - Source: https://developer.chrome.com/docs/extensions/reference/api/permissions
- We do **not** request `tabs`, `history`, `cookies`, `webRequest`,
  `downloads`, or `notifications`.

## Runtime host-permission flow (why there is no "auto prompt on first visit")

- An extension cannot inject a content script into a site before it has that
  site's host permission, so a "prompt appears automatically the first time you
  visit" flow is not implementable. Instead:
  1. The toolbar icon is always clickable.
  2. On a supported site, the popup shows "Enable AI Usage Monitor on this site".
  3. Clicking it calls `chrome.permissions.request` inside that user gesture.
  4. On grant, the worker dynamically registers the content script
     (`chrome.scripting.registerContentScripts`) and injects it immediately
     (`chrome.scripting.executeScript`) — no page reload needed.
  - `chrome.permissions.request` must run during a user gesture; a gesture-
    originated message from the popup/content script satisfies this.
  - Sources:
    https://developer.chrome.com/docs/extensions/reference/api/scripting and
    https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns

## Storage & secrets

- All data is stored locally in `chrome.storage.local`. No server, no sync, no
  telemetry.
- `chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' })` is
  called on startup so **content scripts cannot read local storage** (including
  API keys). Content scripts obtain what they need via typed messages; the
  service worker holds secrets and returns only formatted results.
  - Source: https://developer.chrome.com/docs/extensions/reference/api/storage
- We never claim storage is an encrypted vault. The privacy policy states data
  is stored in local browser extension storage.

## Data disclosure & privacy

- User data handling is disclosed in `docs/store/data-disclosure.*` and the
  privacy policy (`docs/privacy/*`).
- The extension does not sell or share data, shows no ads, and performs no
  analytics. API keys are sent only to the corresponding official platform API
  over HTTPS, never to the developer.

## Review aids

- `docs/store/review-notes.md` explains single purpose, each permission, the
  runtime permission flow, how to verify no chat content is read, and which
  platforms are automatic vs manual/estimate.
