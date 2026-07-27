// @ts-nocheck
/**
 * Produces store screenshots into store-assets/screenshots/:
 *  - real card states from a DEMO harness (tools/demo, built to a scratch dir)
 *  - the real popup and options pages from the built extension in dist/
 *
 * Demo data is confined to the harness and never enters the shipped extension.
 * Requires `npm run build` first (dist/) and the pre-installed Chromium.
 */
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import http from 'node:http';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

/** Tiny static server so ES modules load over http (file:// is CORS-blocked). */
function serve(dir) {
  const server = http.createServer((req, res) => {
    const url = (req.url || '/').split('?')[0];
    const path = resolve(dir, '.' + (url === '/' ? '/demo.html' : url));
    if (!path.startsWith(dir) || !fs.existsSync(path)) {
      res.writeHead(404);
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': MIME[extname(path)] ?? 'application/octet-stream' });
    fs.createReadStream(path).pipe(res);
  });
  return new Promise((res) => server.listen(0, '127.0.0.1', () => res({ server, port: server.address().port })));
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distPath = resolve(root, 'dist');
const outDir = resolve(root, 'store-assets/screenshots');
const scratch = resolve(root, '.demo-build');
const profile = resolve(root, '.pw-shots-profile');

function findChromium() {
  const base = process.env.PLAYWRIGHT_BROWSERS_PATH ?? '/opt/pw-browsers';
  try {
    const dir = fs.readdirSync(base).find((d) => /^chromium-\d+$/.test(d));
    if (dir) {
      const bin = resolve(base, dir, 'chrome-linux/chrome');
      if (fs.existsSync(bin)) return bin;
    }
  } catch {}
  return undefined;
}

async function buildDemo() {
  await build({
    root: resolve(root, 'tools/demo'),
    base: './',
    configFile: false,
    plugins: [react()],
    define: { __DEV_DEMO__: 'true', 'process.env.NODE_ENV': '"production"', __APP_VERSION__: '"0.1.0"' },
    build: { outDir: scratch, emptyOutDir: true, rollupOptions: { input: resolve(root, 'tools/demo/demo.html') } },
    logLevel: 'warn',
  });
}

async function main() {
  if (!fs.existsSync(resolve(distPath, 'manifest.json'))) {
    console.error('✗ dist/ not built — run `npm run build` first.');
    process.exit(1);
  }
  fs.mkdirSync(outDir, { recursive: true });
  fs.rmSync(profile, { recursive: true, force: true });
  console.log('▶ Building demo harness…');
  await buildDemo();

  const executablePath = findChromium();
  const context = await chromium.launchPersistentContext(profile, {
    headless: true,
    deviceScaleFactor: 2,
    viewport: { width: 1000, height: 800 },
    ...(executablePath ? { executablePath } : {}),
    args: [`--disable-extensions-except=${distPath}`, `--load-extension=${distPath}`, '--headless=new', '--no-sandbox'],
  });

  let [sw] = context.serviceWorkers();
  if (!sw) sw = await context.waitForEvent('serviceworker');
  const extId = sw.url().split('/')[2];

  // --- Card states from the demo harness (served over http) ---
  const { server, port } = await serve(scratch);
  const demo = await context.newPage();
  await demo.goto(`http://127.0.0.1:${port}/demo.html`);
  await demo.waitForSelector('#shot-claude', { timeout: 10000 });
  await demo.waitForTimeout(400);
  const shots = [
    ['shot-claude', '03-claude-sidebar.png'],
    ['shot-chatgpt', '02-chatgpt-sidebar.png'],
    ['shot-floating', '04-floating-full.png'],
    ['shot-compact', '07-compact.png'],
    ['shot-mini', '05-mini.png'],
    ['shot-claude-zh', '08-claude-zh.png'],
  ];
  for (const [id, file] of shots) {
    const el = demo.locator('#' + id);
    await el.screenshot({ path: resolve(outDir, file) });
    console.log('  wrote', file);
  }
  await demo.close();
  server.close();

  // --- Popup (real extension page) ---
  const popup = await context.newPage();
  await popup.setViewportSize({ width: 340, height: 460 });
  await popup.goto(`chrome-extension://${extId}/popup/index.html`);
  await popup.waitForTimeout(300);
  await popup.screenshot({ path: resolve(outDir, '01-popup.png') });
  console.log('  wrote 01-popup.png');
  await popup.close();

  // --- Options in English, then seed ZH and re-shoot ---
  const opt = await context.newPage();
  await opt.setViewportSize({ width: 900, height: 900 });
  await opt.goto(`chrome-extension://${extId}/options/index.html`);
  await opt.waitForTimeout(300);
  await opt.screenshot({ path: resolve(outDir, '06-settings.png'), fullPage: false });
  console.log('  wrote 06-settings.png');

  await opt.evaluate(async () => {
    await chrome.storage.local.set({
      'aum:state': {
        schemaVersion: 1,
        global: { otherPlatformsOrder: ['claude', 'chatgpt', 'gemini', 'deepseek'], language: 'zh_CN' },
        platforms: {}, manual: {}, estimateConfig: {}, estimateCounters: {},
      },
    });
  });
  await opt.reload();
  await opt.waitForTimeout(300);
  await opt.screenshot({ path: resolve(outDir, '09-settings-zh.png'), fullPage: false });
  console.log('  wrote 09-settings-zh.png');
  await opt.close();

  await context.close();
  fs.rmSync(profile, { recursive: true, force: true });
  fs.rmSync(scratch, { recursive: true, force: true });
  console.log('✅ Screenshots written to store-assets/screenshots/');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
