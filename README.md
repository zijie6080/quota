# AI Usage Monitor

> 简体中文文档见 [README.zh-CN.md](./README.zh-CN.md)

See your AI subscription quota and API usage **inside the AI sites you already
use** — embedded into the site's own sidebar, not on a separate dashboard.
Local-only, no account, MIT licensed. Desktop Google Chrome, Manifest V3.

![Placeholder: sidebar-embedded card](store-assets/screenshots/placeholder.png)

> Replace the screenshots in `store-assets/screenshots/` following
> [`docs/store/screenshot-checklist.md`](docs/store/screenshot-checklist.md).

## Features

- **Sidebar-embedded quota card** styled per platform to feel native (near "New
  chat" on Claude/ChatGPT, etc.).
- **Graceful fallbacks**: draggable floating card when no sidebar anchor is found;
  mini card when the sidebar is collapsed; restores on expand.
- **Three sizes** (full / compact / mini), saved per platform.
- **Fixed colour thresholds** with text + aria labels (never colour alone).
- **Manual quota**, **opt-in local estimation**, and **official API balance**
  (DeepSeek) — always clearly distinguished, never mixed.
- **Compact toolbar popup** summarising every platform.
- Full **English + Simplified Chinese**, light & dark themes, accessible.

## Supported platforms & support level

| Platform | Level | How |
| --- | --- | --- |
| DeepSeek | **supported** | Official API balance (`/user/balance`) |
| Claude, ChatGPT, Gemini, Cursor, Codex | experimental | Official page DOM (best-effort) + manual + estimate |
| Kimi, Doubao, Tongyi Qianwen, Zhipu GLM, Tencent Yuanbao | base entry | Manual + estimate |

Authoritative details:
[`docs/research/platform-capability-matrix.md`](docs/research/platform-capability-matrix.md).
The store listing only advertises verified capabilities.

## Privacy design

- No account, server, cloud sync, analytics, telemetry, or ads.
- Everything is stored in `chrome.storage.local`, locked to trusted contexts via
  `setAccessLevel('TRUSTED_CONTEXTS')` so content scripts can't read it.
- Never reads chat messages, prompts, responses, files, cookies, or tokens. No
  general fetch/XHR listener.
- API keys: stored locally, only last-4 shown, read only in the service worker,
  sent only to the official platform API. See
  [privacy policy](docs/privacy/privacy-policy.en.md).

## Technical architecture

- **Manifest V3** with a module service worker. No remote code, no `eval` — every
  byte ships in the package.
- **Build**: a small orchestrator (`scripts/build.mjs`) runs Vite four times to
  produce self-contained single-file bundles for the **service worker** (ES) and
  **content script** (IIFE, React + Shadow DOM), plus the **popup** and
  **options** pages. Public assets (manifest, `_locales`, icons) are copied and
  the manifest version injected. This keeps each surface fully self-contained and
  avoids remote/CDN dependencies.
- **Content script** renders into a **Shadow DOM** host (styles isolated both
  ways), positioned by a layout controller (sidebar embed / floating / mini) with
  Pointer-Events dragging and a debounced `MutationObserver` + URL polling for SPA
  navigation.
- **Unified data model** (`src/shared/types/usage.ts`): every platform adapter
  returns a `PlatformUsageSnapshot`; `DataOrigin`/`isEstimated`/`isManual` keep
  sources from being disguised or merged.
- **Adapters** live in `src/platforms/<id>/` (adapter/selectors/parser/theme/
  capabilities), registered in `src/platforms/index.ts`.
- **Secrets** flow: content scripts only send a platform id + operation; the
  worker holds keys and returns formatted results.

```
src/
  background/   service worker: permissions, dynamic content-script registration, API client
  content/      shadow-DOM mount, layout + drag controllers, React app
  components/    shared quota widgets (card, metric row, summary, controls)
  platforms/    per-platform adapters + base + registry
  popup/ options/ React pages
  shared/       types, quota logic, storage, i18n, messaging, utils
```

## Local development

Requires Node.js 20+ (LTS). Then:

```bash
npm ci
npm run icons     # generate PNG icons (once, or when the icon changes)
npm run dev       # watch build into dist/
npm run typecheck
npm run lint
npm run test      # Vitest unit tests
npm run test:e2e  # Playwright smoke tests (build first)
npm run build     # production build into dist/
npm run package   # build + zip into release/
```

### Load the unpacked extension

1. `npm run build`
2. Chrome → `chrome://extensions` → enable **Developer mode**.
3. **Load unpacked** → select the `dist/` folder.
4. Open a supported AI site, click the toolbar icon → **Enable on this site**.

## Testing

- **Unit** (Vitest, jsdom): data model, colour thresholds (with 50/20/5
  boundaries), reset countdown, period clearing, manual/auto switching, estimate
  flags, schema migration, message validation, per-platform parsers with
  de-identified fixtures, multi-candidate selectors, API error redaction, other-
  platform ordering, i18n completeness, DeepSeek balance parser.
- **E2E** (Playwright): the built extension loads, popup and options render, and
  the production bundle contains no demo data.
- **Manual**: real-site checklists in [`docs/manual-testing/`](docs/manual-testing/).

## Build & packaging

`npm run package` produces `release/ai-usage-monitor-v<version>.zip` with
`manifest.json` at the archive root (no wrapper folder), verifies the layout,
prints a SHA-256, and writes `release/BUILD_REPORT.md`. The build fails if demo
data, `eval`, or leaked secrets appear in `dist/`.

## Chrome Web Store submission

1. `npm run package`.
2. Upload `release/ai-usage-monitor-v<version>.zip`.
3. Use `docs/store/listing.*` for copy, `docs/store/data-disclosure.*` for the
   data-safety form, `docs/store/review-notes.md` for reviewers, and host a
   privacy policy from `docs/privacy/`.
4. Add screenshots per `docs/store/screenshot-checklist.md`.

## Maintaining platform adapters

Each site can change its DOM. When a platform's reading breaks:

1. Reproduce on the live site (logged in).
2. Update `src/platforms/<id>/selectors.ts` (multi-candidate, semantic-first) and
   `parser.ts`.
3. Add a fresh **de-identified** fixture in `tests/fixtures/` (structure only — no
   real account data or chat content) and update `tests/unit/parsers.test.ts`.
4. Keep the capability level honest in `capabilities.ts`.
5. Never hardcode quota totals or reset rules — read what the page shows.

## Troubleshooting after a site redesign

- The card should **fail soft**: no crash, an honest status message, and manual/
  estimate still work.
- Check the adapter's `findEmbedTarget` (anchor moved?) and `selectors.ts`.
- If a plan simply doesn't expose quota, the card correctly shows "No quota info".

## Known limitations

- Page reading for the experimental platforms depends on current site layouts.
- Desktop apps, CLIs and IDE plugins are never read — only official web pages and
  official APIs (e.g. the extension does not read the Codex desktop app or the
  Cursor desktop client).
- Desktop Google Chrome only in v0.1.0.

## API key security

Keys are local-only, shown as last-4, read only in the service worker, sent only
to the official platform API over HTTPS, and redacted from errors. Content scripts
never receive keys. `chrome.storage.local` is **not** an encrypted vault and we do
not claim otherwise.

## License

MIT — see [LICENSE](./LICENSE).
