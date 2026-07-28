# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/), and this project adheres to
Semantic Versioning.

## [0.1.0] - 2026-07-27

### Added

- Initial release. Manifest V3 Chrome extension (desktop Chrome only).
- Sidebar-embedded quota card with Shadow-DOM isolation, per-platform theming,
  draggable floating fallback, and auto mini card when the sidebar is collapsed.
- Three card sizes (full / compact / mini), saved per platform.
- Runtime, per-platform host-permission flow (no `<all_urls>`); dynamic content-
  script registration + immediate injection (no reload).
- Unified, strictly-typed usage data model separating automatic, API, manual and
  estimated data.
- Fixed colour thresholds with accessible text/aria labels.
- Manual quota entry, opt-in local estimation (current period only), and official
  DeepSeek API balance reading.
- Toolbar popup summary and a full settings page.
- English + Simplified Chinese UI, light & dark themes.
- Platform adapters: Claude, ChatGPT, Gemini, DeepSeek (verified API balance),
  Cursor, Codex, and base entries for Kimi, Doubao, Tongyi Qianwen, Zhipu GLM,
  Tencent Yuanbao. Auto-read levels are marked honestly (only DeepSeek API is
  `supported`).
- Local-only storage locked to trusted contexts; API-key isolation in the worker.
- Unit tests (Vitest), e2e smoke tests (Playwright), docs, privacy policy, and
  store materials. Production build + ZIP packaging with a demo/secret scan.

### Fixed

- Enabling a site from the popup/options now works reliably. The service worker
  no longer re-calls `chrome.permissions.request` (which rejects without a user
  gesture and aborted the enable). It verifies with `permissions.contains`, and a
  new `permissions.onAdded` listener finalises enabling even if the popup closes
  when the Chrome prompt appears. Startup reconciliation auto-heals installs left
  in a "permission granted but not enabled" state and injects into open tabs.

### Known limitations

- Page reading for Claude/ChatGPT/Gemini/Cursor/Codex is experimental and depends
  on each site's current layout.
- No desktop-app / CLI / IDE-plugin reading.
