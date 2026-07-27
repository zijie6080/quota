// @ts-nocheck
/**
 * Renders polished, store-sized marketing images:
 *  - store-assets/screenshots/store-1280/01..09.png  (exactly 1280×800)
 *  - store-assets/promo/marquee-1400x560.png
 *
 * Card tiles are rendered with React (demo data); the popup/settings tiles embed
 * the raw captures from `npm run screenshots`. Run `npm run screenshots` first.
 */
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import http from 'node:http';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const shotsDir = resolve(root, 'store-assets/screenshots');
const outDir = resolve(shotsDir, 'store-1280');
const promoDir = resolve(root, 'store-assets/promo');
const scratch = resolve(root, '.frames-build');
const profile = resolve(root, '.pw-frames-profile');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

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

function serve(dir) {
  const server = http.createServer((req, res) => {
    const url = (req.url || '/').split('?')[0];
    const path = resolve(dir, '.' + (url === '/' ? '/frames.html' : url));
    if (!path.startsWith(dir) || !fs.existsSync(path)) {
      res.writeHead(404);
      res.end('nf');
      return;
    }
    res.writeHead(200, { 'content-type': MIME[extname(path)] ?? 'application/octet-stream' });
    fs.createReadStream(path).pipe(res);
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r({ server, port: server.address().port })));
}

async function main() {
  for (const f of ['01-popup.png', '06-settings.png', '09-settings-zh.png']) {
    if (!fs.existsSync(resolve(shotsDir, f))) {
      console.error(`✗ ${f} missing — run \`npm run screenshots\` first.`);
      process.exit(1);
    }
  }
  fs.mkdirSync(outDir, { recursive: true });
  fs.rmSync(profile, { recursive: true, force: true });

  console.log('▶ Building store-frame harness…');
  await build({
    root: resolve(root, 'tools/frames'),
    base: './',
    configFile: false,
    plugins: [react()],
    define: { __DEV_DEMO__: 'true', 'process.env.NODE_ENV': '"production"', __APP_VERSION__: '"0.1.0"' },
    build: { outDir: scratch, emptyOutDir: true, rollupOptions: { input: resolve(root, 'tools/frames/frames.html') } },
    logLevel: 'warn',
  });
  // Provide the raw popup/settings captures to the embedded <img> tiles.
  const shotsOut = resolve(scratch, 'shots');
  fs.mkdirSync(shotsOut, { recursive: true });
  for (const f of ['01-popup.png', '06-settings.png', '09-settings-zh.png']) {
    fs.copyFileSync(resolve(shotsDir, f), resolve(shotsOut, f));
  }

  const { server, port } = await serve(scratch);
  const executablePath = findChromium();
  const context = await chromium.launchPersistentContext(profile, {
    headless: true,
    deviceScaleFactor: 1,
    viewport: { width: 1440, height: 900 },
    ...(executablePath ? { executablePath } : {}),
    args: ['--headless=new', '--no-sandbox'],
  });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${port}/frames.html`);
  await page.waitForSelector('#frame-01', { timeout: 10000 });
  await page.waitForTimeout(500);

  const frames = ['01', '02', '03', '04', '05', '06', '07', '08', '09'];
  for (const n of frames) {
    await page.locator('#frame-' + n).screenshot({ path: resolve(outDir, `${n}.png`) });
    console.log('  wrote store-1280/' + n + '.png');
  }
  await page.locator('#frame-marquee').screenshot({ path: resolve(promoDir, 'marquee-1400x560.png') });
  console.log('  wrote promo/marquee-1400x560.png');

  await context.close();
  server.close();
  fs.rmSync(profile, { recursive: true, force: true });
  fs.rmSync(scratch, { recursive: true, force: true });
  console.log('✅ Store frames written.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
