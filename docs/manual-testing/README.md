# Manual Testing

Automated tests use local fixtures and never touch real accounts. The checklists
here cover what must be verified by hand on the real sites with a logged-in
account. **Do not claim real-account verification that was not actually done** —
record the date and result honestly.

## Setup

1. `npm ci`
2. `npm run build`
3. Chrome → `chrome://extensions` → enable Developer mode → "Load unpacked" →
   select `dist/`.

## Core flows (site-agnostic)

- [ ] Toolbar icon is always clickable, even before enabling any site.
- [ ] On a supported site, popup shows "Enable AI Usage Monitor on this site".
- [ ] Clicking Enable shows the Chrome permission prompt for that site only.
- [ ] After approving, the card appears **without reloading** the page.
- [ ] Revisiting the site later injects the card automatically.
- [ ] Declining permission does not repeatedly prompt.
- [ ] Disabling the platform in Settings removes the card on next load and revokes
      the site permission.
- [ ] Sidebar embed works; when no anchor is found, a floating card appears.
- [ ] Floating card drags with the mouse, stays on screen, and its position is
      saved per platform.
- [ ] Collapsing the site's sidebar switches the card to a mini card.
- [ ] full / compact / mini sizes all render correctly.
- [ ] The card shows no prominent platform icon or name; content starts at the
      quota rows; controls are faint until hover.
- [ ] Estimated values show "约 / est."; manual values are tagged "手动 / manual".
- [ ] When an auto read fails, stale auto values disappear (no lingering colour).
- [ ] Colour thresholds look right in light AND dark themes (contrast OK).
- [ ] EN and ZH both fully localised (switch Chrome UI language).
- [ ] "Clear all local data" removes everything and offers the permission choice.
- [ ] Multiple AI tabs open at once: each card is independent; no duplicate cards
      on the same page.

## Per-platform

- `claude.md`
- `chatgpt.md`
- `deepseek.md`
- Gemini / Cursor / Codex and the Chinese platforms follow the same pattern; note
  that automatic reading there is experimental or manual/estimate only.
