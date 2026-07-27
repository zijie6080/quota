# Chrome Web Store — Review Notes

These notes are for the review team.

## Single purpose

AI Usage Monitor shows the user's AI subscription quota and API usage inside the
AI websites they already use (e.g. Claude, ChatGPT), plus a compact popup summary.
Everything the extension does serves this one purpose.

## Permissions justification

- `storage` — persist local settings, manual quota, current-period estimates and
  API keys. Locked to trusted contexts via
  `chrome.storage.local.setAccessLevel('TRUSTED_CONTEXTS')` so content scripts
  can't read it.
- `scripting` — dynamically register/inject the content script on a site only
  after the user enables it; unregister on disable.
- `activeTab` — inject the card into the current tab immediately after the user
  enables the site from the popup (no reload).
- `optional_host_permissions` — per-site access requested at runtime, from a user
  gesture. No `<all_urls>`. Full list in `docs/PERMISSIONS.md`.
- `https://api.deepseek.com/*` (optional) — requested only when the user saves a
  DeepSeek API key, to call the official balance endpoint.

Not requested: `tabs`, `history`, `cookies`, `webRequest`, `downloads`,
`notifications`.

## How the runtime permission flow is triggered

1. Toolbar icon is always clickable.
2. On a supported site, the popup shows "Enable AI Usage Monitor on this site".
3. The click calls `chrome.permissions.request` (user gesture).
4. On grant, the worker registers + injects the content script; the card appears
   without a reload.

There is intentionally no "auto prompt on first visit" because a content script
cannot run before the host permission exists.

## How to verify the extension does not read chat content

- There is no general fetch/XHR/webRequest listener anywhere (search the source:
  no `webRequest`, no monkey-patching of `fetch`).
- Content parsing is in `src/platforms/base/parse-labeled.ts`: it only inspects
  short label+value text (skips any element whose text exceeds 120 chars, which
  excludes chat), and extracts only percentages/counts/money next to known quota
  labels. Fixtures in `tests/fixtures/*.html` and tests in
  `tests/unit/parsers.test.ts` demonstrate this (including a test that long chat
  text is ignored).
- The only network calls are in `src/background/api-client.ts` to official
  platform endpoints, using the user's own key.

## How to test core functionality

1. `npm ci && npm run build` (or load the provided ZIP unzipped).
2. Load `dist/` via chrome://extensions → "Load unpacked".
3. Open a supported site (e.g. claude.ai), click the toolbar icon → "Enable on
   this site" → approve. The card appears in the sidebar (or as a floating card
   if no anchor is found).
4. Optional: In Settings, add a DeepSeek API key to see a real API balance read.
5. `npm run test` and `npm run test:e2e` run unit + e2e smoke tests.

## Automatic vs manual/estimate platforms

- **Verified automatic numeric read:** DeepSeek API balance (official
  `GET /user/balance`).
- **Experimental page DOM (ships with manual + estimate fallback):** Claude,
  ChatGPT, Gemini, Cursor, Codex.
- **Base entry (manual + estimate only):** Kimi, Doubao, Tongyi Qianwen, Zhipu
  GLM, Tencent Yuanbao.

The listing only advertises verified capabilities. See
`docs/research/platform-capability-matrix.md`.

## API keys never sent to the developer

Keys are stored in local storage, read only in the service worker, and sent only
to the corresponding official platform API over HTTPS. There is no developer
backend. Keys are redacted from all error messages
(`src/shared/storage/secrets.ts` → `redactError`, tested).

## No remote code

MV3, no `eval`/`new Function`, no remotely hosted code. The build fails if demo
data or `eval` appear in `dist/` (`scripts/check-no-demo.mjs`).
