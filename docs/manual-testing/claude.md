# Manual Testing — Claude (claude.ai)

Capability: subscription DOM = **experimental**. No consumer API. Manual +
estimate available.

## Verify

- [ ] Card embeds in the left sidebar near "New chat".
- [ ] Selectors in `src/platforms/claude/selectors.ts` still match:
  - sidebar: `nav[aria-label]` / sidebar container.
  - new-chat anchor: `a[href="/new"]` (or current equivalent).
  - logged-in markers: composer / profile button.
- [ ] If a plan/usage widget is visible, confirm the parser reads the right
      labels (Session / Weekly / Opus / Credits). If Claude's layout has changed,
      update `CLAUDE_LABEL_RULES` and re-verify.
- [ ] Logged-out state shows "Sign in to this site…", not a fake number.
- [ ] Collapsing the sidebar switches to a mini floating card.

## If the site changed

Update `selectors.ts` / `parser.ts`, add a fresh de-identified fixture under
`tests/fixtures/`, and update `tests/unit/parsers.test.ts`. Do not hardcode quota
totals; read only what the page shows.

## Verification log

| Date | Chrome version | Result | Notes |
| --- | --- | --- | --- |
| _pending_ | | | Real-account DOM verification not yet performed. |
