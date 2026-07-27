# Implementation Status

Version: 0.1.0 · Updated: 2026-07-27

This file tracks what is done, verified, and outstanding — honestly.

## Done

- MV3 project, build system (4-target Vite orchestrator), icons, `_locales`,
  packaging + ZIP (manifest at root) + SHA-256 + build report.
- Runtime per-platform permission flow; dynamic content-script registration and
  immediate injection; disable/unregister; storage locked to trusted contexts.
- Unified data model; colour thresholds; reset countdown; opt-in estimation
  (current period only); manual entry; source-isolation merge logic.
- Shadow-DOM card: sidebar embed / floating / mini, drag, size controls, faint
  controls, badge, other-platforms strip; SPA/relayout handling; double-inject
  guard.
- Popup + settings page (enable/disable, mode, size, reset position, estimate,
  manual quota, API keys, other-order, colour rules, clear-all-data, about).
- Adapters for all 11 platforms; DeepSeek official balance API (verified).
- i18n (EN + ZH, completeness enforced by test); light/dark; accessibility
  (aria-labels, progressbar roles, text+colour, reduced motion).
- Tests: 86 unit tests passing; Playwright smoke tests passing (extension loads,
  popup + options render, no demo data in bundle).
- Docs: capability matrix, chrome policy notes, PERMISSIONS, privacy policy
  (EN/ZH md+html), store listing/disclosure/review-notes, screenshot checklist,
  manual-testing checklists, README (EN/ZH), CONTRIBUTING, SECURITY, CHANGELOG.

## Verified platforms (automatic numeric read)

- **DeepSeek** — official `GET /user/balance`. Parser unit-tested. End-to-end with
  a real key is pending (needs a real DeepSeek key — external dependency).

## Fixture-verified only (experimental page DOM)

- **Claude**, **ChatGPT** — parser + selectors exercised against de-identified
  fixtures. Live logged-in DOM verification is pending (see docs/manual-testing).
- **Gemini** — parser path present; fixture/live verification pending.
- **Cursor**, **Codex** — manual/estimate; experimental web DOM not yet wired to a
  verified parser.

## Manual/estimate-only platforms

- **Kimi, Doubao, Tongyi Qianwen, Zhipu GLM, Tencent Yuanbao** — base entries:
  descriptor, permission flow, theme, manual + estimate. No automatic read.

## Blocked on external conditions (need real credentials / accounts)

- Real logged-in DOM verification for Claude/ChatGPT/Gemini/Cursor/Codex, and
  end-to-end DeepSeek balance with a real API key. These require real accounts and
  cannot be done in an automated sandbox; checklists are provided in
  `docs/manual-testing/`. **Not claimed as passed.**
- Actual Chrome Web Store submission requires a developer account and the ZIP
  (produced by `npm run package`).
- Final store screenshots require running the extension on the real sites.

## Known risks

- Site redesigns can break the experimental page parsers; adapters fail soft and
  fall back to manual/estimate. Selectors are centralised for easy maintenance.
- Tongyi Qianwen domain (`tongyi.com` vs `tongyi.aliyun.com`) should be
  re-verified before relying on it.
- `subscriptionMetricOrder` for Claude reflects a plausible ordering; confirm
  against the live account page and adjust if the official UI differs.
