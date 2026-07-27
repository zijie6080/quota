# Manual Testing — ChatGPT (chatgpt.com)

Capability: subscription DOM = **experimental**. No consumer API. Manual +
estimate available. Codex web (`chatgpt.com/codex`) routes to the Codex adapter.

## Verify

- [ ] Card embeds in the chat sidebar near "New chat".
- [ ] Selectors in `src/platforms/chatgpt/selectors.ts` still match sidebar,
      new-chat anchor and composer (`#prompt-textarea`).
- [ ] Navigating to `chatgpt.com/codex` is treated as Codex (distinct product),
      not ChatGPT.
- [ ] Logged-out state is honest (no fabricated quota).
- [ ] The extension does NOT read the Codex desktop app / CLI / IDE plugin — only
      the web surface.

## Verification log

| Date | Chrome version | Result | Notes |
| --- | --- | --- | --- |
| _pending_ | | | Real-account DOM verification not yet performed. |
