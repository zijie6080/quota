# Permissions

AI Usage Monitor follows least privilege. This document lists every permission,
why it is needed, and its scope.

## Install-time permissions

| Permission | Why it is needed | Scope |
| --- | --- | --- |
| `storage` | Persist your local settings, manual quota, current-period estimates and API keys in `chrome.storage.local`. Locked to trusted contexts so content scripts can't read it. | Local browser only |
| `scripting` | Dynamically register and inject the content script on a site **after** you enable it, and unregister it when you disable the site. | Only enabled sites |
| `activeTab` | Let the popup act on the current tab (inject the card into the active AI site right after you enable it). | Current tab, on user action |

We deliberately do **not** request: `<all_urls>`, `tabs`, `history`, `cookies`,
`webRequest`, `downloads`, or `notifications`.

## Optional host permissions (requested per platform, at runtime)

Requested only when you click "Enable on this site" (or enable a platform in
Settings), inside that user gesture, via `chrome.permissions.request`:

- `https://claude.ai/*`
- `https://chatgpt.com/*`, `https://chat.openai.com/*`
- `https://gemini.google.com/*`
- `https://chat.deepseek.com/*`, `https://platform.deepseek.com/*`
- `https://cursor.com/*`, `https://www.cursor.com/*`
- `https://kimi.moonshot.cn/*`, `https://www.kimi.com/*`
- `https://www.doubao.com/*`
- `https://tongyi.aliyun.com/*`, `https://www.tongyi.com/*`
- `https://chatglm.cn/*`
- `https://yuanbao.tencent.com/*`

### API host permission

- `https://api.deepseek.com/*` — requested only when you save a DeepSeek API key,
  so the background worker can call the official balance endpoint. Removed when
  you clear data with "remove permissions".

## Revoking

- Disabling a platform in Settings removes its site permission and unregisters
  its content script.
- "Clear all local data" offers an explicit choice to also remove all granted
  site permissions.

## Adding a permission later

Any future permission must: (1) be justified here, (2) use the narrowest scope,
(3) update the privacy policy and store data disclosure. See
`docs/research/chrome-policy-notes.md`.
