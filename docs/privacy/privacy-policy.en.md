# AI Usage Monitor — Privacy Policy

Last updated: 2026-07-27

AI Usage Monitor ("the extension") is a free, open-source (MIT) Chrome extension.
Its single purpose is to show your AI subscription quota and API usage inside the
AI websites you already use.

## Summary

- No account. No server. No cloud sync. No analytics. No telemetry. No ads.
- All data stays in your browser's local extension storage.
- We never sell or share your data.

## What the extension reads

To display quota, the extension reads only quota-related information:

- Plan / subscription name.
- Quota numbers, used/remaining amounts, reset times.
- Current model name and operation types (e.g. image, file, research, code).
- Necessary "an action happened" events for local estimation (see below).
- API balance, cost, budget and rate-limit values (via official APIs you connect).

## What the extension does NOT read

The extension never reads, stores, analyses, or transmits:

- Chat messages, your prompts, or AI responses.
- Code, file contents, or uploaded file names (an upload may be counted as "a
  file upload happened", without storing the name).
- Conversation titles, contacts, browsing history.
- Authentication cookies, session tokens, CSRF tokens, or Authorization headers.
- Any page response body unrelated to quota.

There is no general fetch/XHR traffic listener.

## Data collection priority

1. Official public APIs (only when you provide a key).
2. Visible quota values on official usage/account pages.
3. Local event-based estimation (opt-in).
4. Manual entry.

## Local storage

All settings, manual quota, current-period estimates, floating positions and API
keys are stored only in `chrome.storage.local` on your device. This is local
browser storage — it is **not** an encrypted vault, and we do not describe it as
one. Local storage is locked to trusted extension contexts, so content scripts
running on web pages cannot read it.

## API keys

- API keys are stored only in local storage on your device.
- After saving, the UI shows only the last 4 characters. There is no "reveal full
  key" feature.
- Keys are read only inside the background service worker and are sent only to the
  corresponding official platform API over HTTPS. Keys are never sent to the
  developer, never placed in URLs, and are redacted from any error messages.
- Content scripts never receive API keys.

## Local estimation

If you enable estimation for a platform, the extension counts local events (such
as sending a message or generating an image) to estimate usage for the current
period. It counts event **types**, never event **content**. Counters are cleared
when the period resets and are never kept as historical trends.

## Website permissions

The extension requests access to a specific AI site only when you enable it, from
a button click. See `docs/PERMISSIONS.md`.

## Data sent to third parties

The only outbound requests are to official platform APIs you explicitly connect
(for example, DeepSeek's balance endpoint), using your key, to fetch your own
usage/balance. No data is sent anywhere else.

## Data retention & deletion

- Data lives on your device until you delete it.
- Current-period estimate counters clear automatically at reset.
- "Clear all local data" in Settings deletes platform settings, manual quota,
  estimates, API keys and floating positions, and can also remove granted site
  permissions.

## Changes

Material changes will be reflected in this document and the repository changelog.

## Contact

Open an issue in the project repository.
