import { test, expect, chromium, type BrowserContext } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import fs from 'node:fs';

/**
 * End-to-end smoke tests against the BUILT extension in dist/. Run `npm run
 * build` first. These use the pre-installed Chromium and never touch real
 * accounts — the content-script behaviour is exercised with local fixtures and
 * unit tests instead.
 */
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const distPath = resolve(root, 'dist');
const userDataDir = resolve(root, '.pw-profile');

/** Find a full Chromium (not headless_shell) — extensions require full Chrome. */
function findChromium(): string | undefined {
  const base = process.env.PLAYWRIGHT_BROWSERS_PATH ?? '/opt/pw-browsers';
  try {
    const dir = fs.readdirSync(base).find((d) => /^chromium-\d+$/.test(d));
    if (dir) {
      const bin = resolve(base, dir, 'chrome-linux/chrome');
      if (fs.existsSync(bin)) return bin;
    }
    const direct = resolve(base, 'chromium');
    if (fs.existsSync(direct)) return direct;
  } catch {
    /* fall through */
  }
  return undefined;
}

let context: BrowserContext;
let extensionId: string;

test.beforeAll(async () => {
  if (!fs.existsSync(resolve(distPath, 'manifest.json'))) {
    throw new Error('dist/ not built — run `npm run build` before e2e tests.');
  }
  fs.rmSync(userDataDir, { recursive: true, force: true });
  const executablePath = findChromium();
  context = await chromium.launchPersistentContext(userDataDir, {
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: [
      `--disable-extensions-except=${distPath}`,
      `--load-extension=${distPath}`,
      '--headless=new',
      '--no-sandbox',
    ],
  });
  // Resolve the extension id from the service worker.
  let [sw] = context.serviceWorkers();
  if (!sw) sw = await context.waitForEvent('serviceworker');
  extensionId = sw.url().split('/')[2] ?? '';
  expect(extensionId).not.toBe('');
});

test.afterAll(async () => {
  await context?.close();
  fs.rmSync(userDataDir, { recursive: true, force: true });
});

test('popup page renders the app name', async () => {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/popup/index.html`);
  await expect(page.getByText('AI Usage Monitor')).toBeVisible();
  // Popup lists preset platforms (e.g. Claude, DeepSeek).
  await expect(page.getByText('Claude')).toBeVisible();
  await expect(page.getByText('DeepSeek')).toBeVisible();
  await page.close();
});

test('options page renders settings sections', async () => {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/options/index.html`);
  await expect(page.getByText('Settings')).toBeVisible();
  // Colour-rules section is present.
  await expect(page.getByText(/Colour rules|Color rules/i)).toBeVisible();
  await page.close();
});

test('production bundle contains no demo quota data', async () => {
  const content = fs.readFileSync(resolve(distPath, 'content.js'), 'utf8');
  expect(content).not.toContain('DEMO_SNAPSHOT');
  expect(content).not.toMatch(/\beval\(/);
});
