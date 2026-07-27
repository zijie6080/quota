# Platform Capability Matrix

Last verified: **2026-07-27** (development day). Quota totals and DOM structures
change frequently, so this matrix records **capabilities and collection
strategy**, not specific quota numbers. No fixed quota totals or reset rules are
hardcoded in business logic — the code only reads what the current official page
/ API actually returns.

Legend for **Auto-read stability**:

- `supported` — verified against an official API/page and safe to mark as working.
- `experimental` — a plausible collection path exists but was not verified against
  a live logged-in account; treat as best-effort, ships behind manual/estimate.
- `manual-only` — no reliable automatic path; user enters values.
- `unavailable` — capability does not exist for a normal user.

| Platform | Current domain(s) | Subscription shown on an official web page? | Official API exists? | What a normal API key can read | Verifiable fields | Recommended collection | Manual mode | Estimate mode | Stability | Consumer API key usable? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Claude** | claude.ai | Partially (plan/usage surfaced in-app; layout varies) | Yes (Anthropic API), **usage only via org/Admin API** | Not user subscription usage; Admin usage needs an admin key | plan name, session/weekly indicators when present | Official page DOM | yes | yes | `experimental` | No |
| **ChatGPT** | chatgpt.com (legacy chat.openai.com) | Partially (message/limit hints appear contextually) | Yes (OpenAI API); legacy billing/usage endpoints deprecated for user keys | Not ChatGPT Plus/Pro usage | message/image/research limit hints when present | Official page DOM | yes | yes | `experimental` | No |
| **Gemini** | gemini.google.com | Partially | Google AI / Vertex APIs (separate product) | Not consumer Gemini app usage | usage/limit hints when present | Official page DOM | yes | yes | `experimental` | No |
| **DeepSeek** | chat.deepseek.com, platform.deepseek.com, api.deepseek.com | Chat is pay-as-you-go (no fixed subscription quota) | **Yes** — `GET https://api.deepseek.com/user/balance` | Account balance: `is_available`, `balance_infos[]` (`currency`, `total_balance`, `granted_balance`, `topped_up_balance`) | balance per currency | **Official API** (Bearer key) | yes | manual-only | `supported` (API balance) | **Yes** |
| **Cursor** | cursor.com (+ www) | Web dashboard shows usage; structure not verified here | Limited/unstable public usage API | Not a stable public per-user usage API | dashboard usage when present | Official web dashboard DOM | yes | manual-only | `experimental` | No |
| **Codex** | chatgpt.com/codex | Web surface under ChatGPT; shares OpenAI account | See ChatGPT | Not Codex usage | web usage hints when present | Official page DOM | yes | manual-only | `experimental` | No |
| **Kimi** | kimi.moonshot.cn, kimi.com | Not verified | Moonshot API (separate) | Not verified for consumer usage | — | Manual / estimate | yes | yes | `manual-only` | No |
| **Doubao** | doubao.com | Not verified | Volcengine API (separate) | Not verified | — | Manual / estimate | yes | yes | `manual-only` | No |
| **Tongyi Qianwen** | tongyi.aliyun.com, tongyi.com *(domain re-verify pending)* | Not verified | DashScope API (separate) | Not verified | — | Manual / estimate | yes | yes | `manual-only` | No |
| **Zhipu GLM** | chatglm.cn | Not verified | Zhipu OpenAPI (separate) | Not verified | — | Manual / estimate | yes | yes | `manual-only` | No |
| **Tencent Yuanbao** | yuanbao.tencent.com | Not verified | Hunyuan API (separate) | Not verified | — | Manual / estimate | yes | yes | `manual-only` | No |

## Notes and official sources

- **DeepSeek balance API** — the only verified automatic *numeric* read in
  v0.1.0. Verified from the DeepSeek API docs: `GET /user/balance` with a Bearer
  token returns `is_available` and `balance_infos[]`. Source:
  https://api-docs.deepseek.com/api/get-user-balance/
- **Anthropic / Claude** — consumer subscription usage (Claude.ai / Claude Code /
  Cowork) has no public per-user usage API; token/cost usage is exposed through
  the organisation/Admin API, which requires an admin key. Therefore a normal
  user API key cannot read subscription usage. Sources: Anthropic API docs
  (Admin/usage) and pricing/plan documentation.
- **OpenAI / ChatGPT & Codex** — no public API exposes ChatGPT Plus/Pro
  subscription usage; historical billing/usage endpoints are not usable for
  per-user quota with a normal key. Codex web lives under `chatgpt.com/codex`.
  The extension never reads the Codex desktop app, CLI, or IDE plugin state.
- **Cursor** — only the official web dashboard is considered; the desktop app's
  internal state is never read. No stable public usage API was verified.
- **Chinese platforms (Kimi / Doubao / Tongyi / GLM / Yuanbao)** — shipped as
  base entries (config + permission flow + theme + manual + estimate). Automatic
  reading is not verified and is **not** advertised as supported.

## Honesty rules encoded in the product

1. Capability levels above map 1:1 to `PlatformCapabilities` in
   `src/platforms/*/capabilities.ts` (or the basic descriptor). Nothing is
   marked `supported` for auto-read unless verified.
2. The store listing only advertises verified, completed capabilities.
3. If an automatic read fails, the card clears stale auto data and shows an
   honest status — it never keeps showing an old green/yellow/red value.
4. Estimated and manual values are always visibly tagged and never merged with
   automatic data.
