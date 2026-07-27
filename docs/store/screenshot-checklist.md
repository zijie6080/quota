# Screenshot Checklist (Chrome Web Store)

Capture at 1280×800 (or 640×400) PNG. **Label demo data as "demo" in the
screenshot caption.** Demo data must come only from dev mode / fixtures — never
from the production build, which shows no fabricated quota.

| # | Shot | Notes |
| --- | --- | --- |
| 1 | Claude sidebar embed | Card embedded near "New chat"; full size. |
| 2 | ChatGPT sidebar embed | Card embedded in the chat sidebar. |
| 3 | Floating full card | Draggable floating card (site with no anchor). |
| 4 | Mini card | Collapsed sidebar → bottom-right mini card. |
| 5 | Toolbar popup | Popup with platform list + "Enable on this site". |
| 6 | Settings — platforms | Options page platform cards + capability badges. |
| 7 | Manual quota | Adding a manual quota entry in Settings. |
| 8 | Language (EN + ZH) | One EN and one ZH screenshot of the same view. |
| 9 | Privacy & local storage | About/privacy section emphasising local-only. |

## How to produce demo screenshots safely

- Run the extension in a dev build with the `__DEV_DEMO__` flag enabled (dev
  only). The production ZIP never enables demo data.
- Alternatively, load the fixtures in `tests/fixtures/` and enter manual values.
- Do not include any real account data, API keys, or chat content in
  screenshots.

Save exported PNGs into `store-assets/screenshots/`.
