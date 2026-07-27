# Manual Testing — DeepSeek

Capability: **API balance = supported** (official `GET /user/balance`). The chat
site is pay-as-you-go with no subscription quota widget.

## Verify

- [ ] In Settings → DeepSeek, add an API key from platform.deepseek.com.
- [ ] On save, Chrome prompts for `https://api.deepseek.com/*` permission.
- [ ] The card / popup shows the real balance in the ORIGINAL currency (CNY/USD),
      not converted.
- [ ] Only the last 4 characters of the key are shown; there is no reveal button.
- [ ] Remove the key → the API metric disappears; the host permission can be
      revoked via "Clear all local data → remove permissions".
- [ ] An invalid key produces a clean, redacted error state, not a stack trace,
      and never prints the key to the console.

## Verification log

| Date | Result | Notes |
| --- | --- | --- |
| _pending_ | | Needs a real DeepSeek API key to verify end-to-end. |
