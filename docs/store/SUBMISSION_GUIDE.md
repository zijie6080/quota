# Chrome Web Store — Step-by-Step Submission Guide / 上架手把手指南

This guide walks you through publishing AI Usage Monitor. English first, then 简体中文.

---

## English

### 0. What you already have

- Package to upload: `release/ai-usage-monitor-v0.1.0.zip` (manifest.json at the
  ZIP root — required).
- Store copy: `docs/store/listing.en.md`, `docs/store/listing.zh-CN.md`.
- Data-safety answers: `docs/store/data-disclosure.en.md`.
- Reviewer notes: `docs/store/review-notes.md`.
- Privacy policy to host: `docs/privacy/privacy-policy.en.html` (and zh-CN).
- Screenshots: `store-assets/screenshots/` (01–09).
- Store icon: `store-assets/icons/icon128.png`. Promo tiles in `store-assets/promo/`.

To regenerate the package and screenshots at any time:

```bash
npm ci
npm run build
npm run package       # -> release/ai-usage-monitor-v0.1.0.zip + BUILD_REPORT.md
npm run screenshots   # -> store-assets/screenshots/*.png
```

### 1. Create a developer account (one-time)

1. Go to https://chrome.google.com/webstore/devconsole/ and sign in with the
   Google account you want to publish under.
2. Accept the developer agreement and **pay the one-time US$5 registration fee**.
   (This is a Google fee — I cannot pay it for you.)
3. Fill in your developer profile (name, contact email). A verified email is
   required before publishing.

### 2. Host your privacy policy (required)

Chrome requires a public privacy-policy URL. Options:

- Easiest: enable **GitHub Pages** on your repo and use the URL of
  `docs/privacy/privacy-policy.en.html`, or
- Paste the contents into any static host (Netlify, Vercel, your own site).

Keep the URL handy — you'll paste it in the listing.

### 3. Create the item and upload the ZIP

1. In the Developer Dashboard, click **+ New item**.
2. Upload `release/ai-usage-monitor-v0.1.0.zip`.
3. Wait for it to process. If it complains about the manifest, confirm you
   uploaded the ZIP from `release/` (manifest.json must be at the root — it is).

### 4. Fill in the Store listing tab

- **Product name**: `AI Usage Monitor`
- **Summary (short description)**: copy the short description from
  `docs/store/listing.en.md`.
- **Detailed description**: copy the full description from the same file.
- **Category**: Productivity.
- **Language**: English (add Chinese (Simplified) as an additional language and
  paste `listing.zh-CN.md` content if you want a localized listing).
- **Icon**: upload `store-assets/icons/icon128.png` (or let it use the one in the
  package).
- **Screenshots**: upload from `store-assets/screenshots/`. Recommended order:
  `01-popup`, `03-claude-sidebar`, `02-chatgpt-sidebar`, `04-floating-full`,
  `05-mini`, `06-settings`, `07-compact`, `08-claude-zh`, `09-settings-zh`.
  - Store requires 1280×800 or 640×400. If a shot is rejected for size, open it
    and export/pad it onto a 1280×800 canvas (any image editor), then re-upload.
  - Add a caption noting demo data on the card shots.
- **Promo tiles** (optional but recommended): `store-assets/promo/`.

### 5. Privacy practices tab (this is where most reviews stall — do it carefully)

- **Single purpose**: paste the "Single purpose" text from
  `docs/store/review-notes.md`.
- **Permission justifications**: for each permission, paste the matching line
  from `review-notes.md` / `docs/PERMISSIONS.md`:
  - `storage` — local settings/quota/keys, locked to trusted contexts.
  - `scripting` — register/inject content script only on sites you enable.
  - `activeTab` — inject the card into the current tab after you enable it.
  - Host permissions — requested at runtime, per site; no `<all_urls>`.
- **Remote code**: answer **No** (everything is bundled).
- **Data usage / data safety**: use `docs/store/data-disclosure.en.md`:
  - Collects user data? **Yes**, stored locally only.
  - Sold to third parties? **No.**
  - Used for unrelated purposes / creditworthiness? **No.**
  - Encrypted in transit? **Yes** (official API calls over HTTPS).
  - Check the data types you store (settings; and API keys if the user adds one).
- **Privacy policy URL**: paste the URL from step 2.

### 6. Reviewer notes

In the field for notes to the reviewer, paste `docs/store/review-notes.md`
(especially the "How to verify the extension does not read chat content" and
"How to test core functionality" sections). This speeds up review.

### 7. Distribution

- **Visibility**: Public (or Unlisted if you want to share by link first).
- **Regions**: all, unless you have a reason to limit.

### 8. Submit for review

1. Click **Submit for review**.
2. Review typically takes a few hours to a few business days.
3. If rejected, the email states the reason. Common ones and fixes:
   - *"Requesting more permissions than needed"* → we already avoid this; point
     them to the runtime per-site flow in the reviewer notes.
   - *"Privacy policy missing/inaccessible"* → make sure the URL is public.
   - *"Screenshot size"* → pad to 1280×800 and re-submit.

### 9. After approval

- The extension goes live at its Web Store URL. Note that URL.
- To ship an update: bump `version` in `package.json`, run `npm run package`,
  and upload the new ZIP to the same item.

---

## 简体中文

### 0. 你已经拥有的材料

- 待上传安装包：`release/ai-usage-monitor-v0.1.0.zip`（manifest.json 位于 ZIP 根
  目录，这是硬性要求）。
- 商店文案：`docs/store/listing.zh-CN.md`、`docs/store/listing.en.md`。
- 数据安全问卷答案：`docs/store/data-disclosure.zh-CN.md`。
- 审核说明：`docs/store/review-notes.md`。
- 需托管的隐私政策：`docs/privacy/privacy-policy.zh-CN.html`（及英文版）。
- 截图：`store-assets/screenshots/`（01–09）。
- 商店图标：`store-assets/icons/icon128.png`；宣传图见 `store-assets/promo/`。

随时可重新生成安装包与截图：

```bash
npm ci
npm run build
npm run package       # 生成 release/ai-usage-monitor-v0.1.0.zip + BUILD_REPORT.md
npm run screenshots   # 生成 store-assets/screenshots/*.png
```

### 1. 注册开发者账号（一次性）

1. 打开 https://chrome.google.com/webstore/devconsole/ ，用你要发布的 Google 账号
   登录。
2. 同意开发者协议，并支付**一次性 5 美元注册费**（这是 Google 收取的费用，我无法
   代付）。
3. 填写开发者资料（名称、联系邮箱）。发布前需完成邮箱验证。

### 2. 托管隐私政策（必需）

Chrome 要求提供一个公开的隐私政策 URL。可选：

- 最简单：在你的仓库开启 **GitHub Pages**，使用
  `docs/privacy/privacy-policy.zh-CN.html` 的访问地址；或
- 把内容部署到任意静态托管（Netlify、Vercel、自有网站）。

记下这个 URL，后面填写商品信息时要用。

### 3. 新建商品并上传 ZIP

1. 在开发者后台点击 **+ 新增项目 / New item**。
2. 上传 `release/ai-usage-monitor-v0.1.0.zip`。
3. 等待处理。若提示 manifest 问题，请确认上传的是 `release/` 里的 ZIP
   （manifest.json 必须在根目录——本包已满足）。

### 4. 填写“商品信息”标签页

- **名称**：`AI 额度助手`（英文 `AI Usage Monitor`）。
- **摘要（简短说明）**：复制 `docs/store/listing.zh-CN.md` 的简短说明。
- **详细说明**：复制同文件的完整说明。
- **类别**：效率 / Productivity。
- **语言**：中文（简体）；如需英文版，添加英文语言并粘贴 `listing.en.md`。
- **图标**：上传 `store-assets/icons/icon128.png`。
- **截图**：从 `store-assets/screenshots/` 上传。推荐顺序：`01-popup`、
  `03-claude-sidebar`、`02-chatgpt-sidebar`、`04-floating-full`、`05-mini`、
  `06-settings`、`07-compact`、`08-claude-zh`、`09-settings-zh`。
  - 商店要求 1280×800 或 640×400。如某图因尺寸被拒，用任意图片工具把它垫到
    1280×800 画布再上传。
  - 卡片类截图请在说明中标注“演示数据”。
- **宣传图**（可选建议）：`store-assets/promo/`。

### 5. “隐私权保护规范”标签页（审核最常卡在这里，请仔细填）

- **单一用途**：粘贴 `docs/store/review-notes.md` 的“单一用途”说明。
- **各权限用途**：逐项粘贴 `review-notes.md` / `docs/PERMISSIONS.md` 中对应说明：
  - `storage`——本地设置/额度/密钥，锁定为受信任上下文。
  - `scripting`——仅在你启用的网站注册并注入内容脚本。
  - `activeTab`——启用后把卡片注入当前标签页。
  - 主机权限——运行时按网站申请；不使用 `<all_urls>`。
- **远程代码**：选 **否**（全部随包发布）。
- **数据用途 / 数据安全**：使用 `docs/store/data-disclosure.zh-CN.md`：
  - 是否收集用户数据？**是**，仅本地保存。
  - 是否出售给第三方？**否。**
  - 是否用于无关用途 / 信用评估？**否。**
  - 传输中是否加密？**是**（官方 API 调用走 HTTPS）。
  - 勾选你保存的数据类型（设置；以及用户填写时的 API Key）。
- **隐私政策 URL**：粘贴第 2 步的地址。

### 6. 审核备注

在“给审核者的备注”里粘贴 `docs/store/review-notes.md`（尤其是“如何验证不读取聊天
正文”和“如何测试核心功能”两节），能加快审核。

### 7. 发布范围

- **可见性**：公开（或先选“不公开/Unlisted”通过链接分享）。
- **地区**：默认全部，除非你有特别需要。

### 8. 提交审核

1. 点击 **提交审核 / Submit for review**。
2. 审核通常需要数小时到数个工作日。
3. 若被拒，邮件会说明原因。常见及应对：
   - “申请了超出需要的权限” → 本扩展已避免；把审核备注中的运行时按站授权流程指给他们。
   - “隐私政策缺失/无法访问” → 确认 URL 公开可访问。
   - “截图尺寸不符” → 垫到 1280×800 后重新提交。

### 9. 通过之后

- 扩展会在其商店页面上线，记下该 URL。
- 发布更新：在 `package.json` 提升 `version`，运行 `npm run package`，把新 ZIP
  上传到同一商品即可。

---

## Things only you can do (blockers)

- Pay the US$5 developer registration fee. / 支付 5 美元开发者注册费。
- Host the privacy policy at a public URL. / 托管公开的隐私政策 URL。
- Optionally verify the experimental platforms on real logged-in accounts and
  DeepSeek with a real API key before relying on auto-read (see
  `docs/manual-testing/`). / 上架前可在真实账号上验证实验性平台，DeepSeek 需真实
  API Key（见 `docs/manual-testing/`）。
