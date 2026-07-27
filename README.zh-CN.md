# AI 额度助手

> English docs: [README.md](./README.md)

在你**正在使用的 AI 网站中直接查看**订阅额度与 API 用量——嵌入网站自身侧栏，而不是
另开仪表盘。数据仅存本地、无需账号、MIT 开源。仅支持桌面版 Google Chrome，Manifest V3。

![占位图：侧栏嵌入卡片](store-assets/screenshots/placeholder.png)

> 请按 [`docs/store/screenshot-checklist.md`](docs/store/screenshot-checklist.md)
> 替换 `store-assets/screenshots/` 中的截图。

## 功能

- **侧栏嵌入的额度卡片**，按平台原生适配（Claude/ChatGPT 的“新建对话”附近等）。
- **优雅降级**：找不到侧栏锚点时用可拖拽悬浮卡；侧栏收起时用迷你卡；展开时恢复嵌入。
- **三档尺寸**（完整 / 紧凑 / 迷你），按平台保存。
- **固定颜色阈值**，并配文字与 aria 标签（不只用颜色表达状态）。
- **手动额度**、**可选本地估算**、**官方 API 余额**（DeepSeek）——始终清晰区分，绝不混淆。
- **工具栏弹窗**一览所有平台。
- 完整**简体中文 + 英文**，浅色与深色主题，无障碍支持。

## 支持平台与支持等级

| 平台 | 等级 | 方式 |
| --- | --- | --- |
| DeepSeek | **已支持** | 官方 API 余额（`/user/balance`） |
| Claude、ChatGPT、Gemini、Cursor、Codex | 实验性 | 官方页面 DOM（尽力而为）+ 手动 + 估算 |
| Kimi、豆包、通义千问、智谱清言、腾讯元宝 | 基础入口 | 手动 + 估算 |

详见 [`docs/research/platform-capability-matrix.md`](docs/research/platform-capability-matrix.md)。
商店文案只宣传已验证的能力。

## 隐私设计

- 无账号、无服务器、无云同步、无数据分析、无遥测、无广告。
- 所有数据保存在 `chrome.storage.local`，并通过
  `setAccessLevel('TRUSTED_CONTEXTS')` 锁定为受信任上下文，内容脚本无法读取。
- 绝不读取聊天正文、提示词、回复、文件、Cookie 或 Token；不建立通用 fetch/XHR 监听。
- API Key：仅本地保存、只显示末尾 4 位、只在 Service Worker 内读取、只发送给对应
  平台官方 API。详见[隐私政策](docs/privacy/privacy-policy.zh-CN.md)。

## 技术架构

- **Manifest V3**，模块化 Service Worker。无远程代码、无 `eval`——所有代码随包发布。
- **构建**：`scripts/build.mjs` 调用四次 Vite，分别产出自包含的单文件
  **Service Worker**（ES）与**内容脚本**（IIFE，React + Shadow DOM），以及
  **弹窗**与**设置页**。随后复制公共资源并注入 manifest 版本号，避免任何 CDN 依赖。
- **内容脚本**渲染进 **Shadow DOM** 宿主（双向样式隔离），由布局控制器决定
  侧栏嵌入 / 悬浮 / 迷你，使用 Pointer Events 拖拽，并以防抖 `MutationObserver` +
  URL 轮询应对 SPA 导航。
- **统一数据模型**（`src/shared/types/usage.ts`）：每个适配器返回
  `PlatformUsageSnapshot`；`DataOrigin`/`isEstimated`/`isManual` 确保来源不被伪装或合并。
- **适配器**位于 `src/platforms/<id>/`，在 `src/platforms/index.ts` 注册。
- **密钥**流程：内容脚本只发送平台 ID 与操作类型；Worker 持有密钥并只返回格式化结果。

## 本地开发

需要 Node.js 20+（LTS）：

```bash
npm ci
npm run icons     # 生成 PNG 图标（首次或更换图标时）
npm run dev       # 监听构建到 dist/
npm run typecheck
npm run lint
npm run test      # Vitest 单元测试
npm run test:e2e  # Playwright 冒烟测试（先 build）
npm run build     # 生产构建到 dist/
npm run package   # 构建并打包到 release/
```

### 加载未打包扩展

1. `npm run build`
2. Chrome → `chrome://extensions` → 打开**开发者模式**。
3. **加载已解压的扩展程序** → 选择 `dist/` 目录。
4. 打开支持的 AI 网站，点击工具栏图标 →**在此网站启用**。

## 测试

- **单元**（Vitest + jsdom）：数据模型、颜色阈值（含 50/20/5 边界）、重置倒计时、
  周期清空、手动/自动切换、估算标记、schema 迁移、消息校验、各平台 parser（脱敏
  fixture）、多候选选择器、API 错误脱敏、其他平台排序、i18n 完整性、DeepSeek 余额解析。
- **E2E**（Playwright）：扩展可加载、弹窗与设置页可渲染、生产包不含 Demo 数据。
- **人工**：真实网站清单见 [`docs/manual-testing/`](docs/manual-testing/)。

## 构建与打包

`npm run package` 生成 `release/ai-usage-monitor-v<版本>.zip`（`manifest.json`
位于根目录，无嵌套文件夹），校验结构、输出 SHA-256，并写入
`release/BUILD_REPORT.md`。若 `dist/` 含 Demo 数据、`eval` 或泄露密钥，构建失败。

## 上架 Chrome Web Store

1. `npm run package`。
2. 上传 `release/ai-usage-monitor-v<版本>.zip`。
3. 文案用 `docs/store/listing.*`，数据安全表用 `docs/store/data-disclosure.*`，
   审核说明用 `docs/store/review-notes.md`，隐私政策托管自 `docs/privacy/`。
4. 按 `docs/store/screenshot-checklist.md` 添加截图。

## 维护平台适配器

网站 DOM 可能变化。当某平台读取失效时：

1. 在真实网站（已登录）复现。
2. 更新 `src/platforms/<id>/selectors.ts`（多候选、语义优先）与 `parser.ts`。
3. 在 `tests/fixtures/` 添加新的**脱敏** fixture（仅结构，无真实账号或聊天内容），
   并更新 `tests/unit/parsers.test.ts`。
4. 在 `capabilities.ts` 中保持诚实的能力等级。
5. 绝不硬编码额度总量或重置规则——只读页面真实显示的内容。

## 网站改版后的排查

- 卡片应**安全失败**：不崩溃、显示诚实状态，手动/估算仍可用。
- 检查适配器的 `findEmbedTarget`（锚点是否移动）与 `selectors.ts`。
- 若某套餐本就不提供额度，卡片会正确显示“额度信息暂不可用”。

## 已知限制

- 实验性平台的页面读取取决于各网站当前布局。
- 绝不读取桌面客户端、CLI 或 IDE 插件——只读取官方网页与官方 API（例如不读取
  Codex 桌面应用或 Cursor 桌面客户端）。
- v0.1.0 仅支持桌面版 Google Chrome。

## API Key 安全

密钥仅本地保存、只显示末尾 4 位、只在 Service Worker 内读取、只通过 HTTPS 发送给
官方平台 API，并在错误信息中脱敏。内容脚本永不接收密钥。`chrome.storage.local`
**不是**加密保险箱，我们也不会如此宣称。

## 许可证

MIT——见 [LICENSE](./LICENSE)。
