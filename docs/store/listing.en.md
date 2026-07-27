# Store Listing (English)

## Name

AI Usage Monitor

## Short description (≤132 chars)

See your AI subscription quota and API usage right inside the AI sites you use — Claude, ChatGPT and more. Local-only, no account.

## Full description

AI Usage Monitor puts your AI quota where you actually need it: embedded in the
sidebar of the AI site you're using, not on a separate dashboard. Glance at how
much of your session, weekly, or API budget is left without leaving the page.

**Why it's different**
- The quota card embeds into the site's own sidebar (near "New chat"), matching
  the site's look. If it can't find a safe anchor, it becomes a draggable
  floating card. When the sidebar collapses, it shrinks to a mini card.
- Three sizes (full / compact / mini), per-platform, saved automatically.
- A compact toolbar popup summarises every platform at a glance.

**Private by design**
- No account, no server, no cloud sync, no analytics, no ads.
- Everything is stored locally in your browser.
- It never reads your chats, prompts, responses, files, cookies or tokens.
- Open source (MIT).

**How data is read (honestly labelled)**
- DeepSeek: real API balance via the official balance endpoint (add your key).
- Claude, ChatGPT, Gemini, Cursor, Codex: best-effort reading from the official
  page (experimental), with manual entry and opt-in local estimation as reliable
  fallbacks.
- Kimi, Doubao, Tongyi Qianwen, Zhipu GLM, Tencent Yuanbao: base entries with
  manual entry and estimation.
- Estimated and manual values are always clearly marked; automatic and manual
  data are never mixed up.

**Per-platform permissions**
- Nothing is requested at install for AI sites. You enable each site with one
  click from the popup, granting access only to that site.

## Core features

- Sidebar-embedded quota card with native theming per platform.
- Draggable floating card + auto mini card when the sidebar is collapsed.
- Fixed colour thresholds (green → yellow → orange → red → dark red → grey).
- Manual quota, opt-in local estimation, and official API balance (DeepSeek).
- Full English + Simplified Chinese UI, light & dark themes, accessible.

## Privacy

Local-only. No account/server/analytics/ads. See the privacy policy.

## Permissions

`storage`, `scripting`, `activeTab`, plus per-site access requested at runtime.
No `<all_urls>`. See PERMISSIONS.md.

## Platform support status

- Verified automatic: DeepSeek (API balance).
- Experimental page reading (manual/estimate fallback): Claude, ChatGPT, Gemini,
  Cursor, Codex.
- Base entry (manual/estimate): Kimi, Doubao, Tongyi Qianwen, Zhipu GLM, Tencent
  Yuanbao.

## How to use

1. Install and open a supported AI site.
2. Click the toolbar icon → "Enable AI Usage Monitor on this site" → approve.
3. The card appears in the sidebar. Drag it if it floats; switch sizes from the
   top-right controls.
4. Optional: open Settings to add manual quota, enable estimation, or add a
   DeepSeek API key.

## Known limitations

- Page reading for Claude/ChatGPT/Gemini/Cursor/Codex depends on each site's
  current layout and is best-effort; use manual/estimate if a site changes.
- Desktop apps, CLIs and IDE plugins are never read — only official web pages and
  official APIs.
- Desktop Google Chrome only. No mobile/Firefox/Safari/Edge support in v0.1.0.
