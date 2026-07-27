// @ts-nocheck
/**
 * Build orchestrator for the AI Usage Monitor MV3 extension.
 *
 * Produces a fully self-contained `dist/` directory:
 *   dist/background.js      ES-module service worker (single file)
 *   dist/content.js         IIFE content script (React + Shadow DOM, single file)
 *   dist/popup/index.html   popup page + hashed assets
 *   dist/options/index.html options page + hashed assets
 *   dist/manifest.json      copied from public/ with version injected
 *   dist/_locales/...        copied from public/
 *   dist/icons/...           copied from public/ (run `npm run icons` first)
 *
 * No remote code, no eval, no CDN. Everything is bundled locally.
 */
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import fs from 'node:fs';
import fsp from 'node:fs/promises';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const distDir = resolve(root, 'dist');

const alias = {
  '@shared': resolve(root, 'src/shared'),
  '@platforms': resolve(root, 'src/platforms'),
  '@components': resolve(root, 'src/components'),
};

const pkg = JSON.parse(fs.readFileSync(resolve(root, 'package.json'), 'utf8'));
const watch = process.argv.includes('--watch');

/** Demo/mock data is compiled out of production builds via this define. */
const define = {
  __DEV_DEMO__: 'false',
  'process.env.NODE_ENV': JSON.stringify('production'),
  __APP_VERSION__: JSON.stringify(pkg.version),
};

async function clean() {
  await fsp.rm(distDir, { recursive: true, force: true });
  await fsp.mkdir(distDir, { recursive: true });
}

/** Single-file bundle for the service worker (ES module) and content script (IIFE). */
function singleFileConfig({ entry, fileName, format, name }) {
  return {
    root,
    configFile: false,
    resolve: { alias },
    define,
    plugins: [react()],
    build: {
      outDir: distDir,
      emptyOutDir: false,
      target: 'chrome110',
      minify: false,
      sourcemap: false,
      lib: {
        entry: resolve(root, entry),
        formats: [format],
        name,
        fileName: () => fileName,
      },
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
          entryFileNames: fileName,
          assetFileNames: 'assets/[name][extname]',
        },
      },
      watch: watch ? {} : null,
    },
  };
}

/** Regular extension page (popup / options) built from its own HTML root. */
function pageConfig(pageName) {
  return {
    root: resolve(root, `src/${pageName}`),
    base: './',
    configFile: false,
    resolve: { alias },
    define,
    plugins: [react()],
    build: {
      outDir: resolve(distDir, pageName),
      emptyOutDir: true,
      target: 'chrome110',
      sourcemap: false,
      rollupOptions: {
        input: resolve(root, `src/${pageName}/index.html`),
      },
    },
  };
}

async function copyPublic() {
  const publicDir = resolve(root, 'public');
  const manifest = JSON.parse(fs.readFileSync(resolve(publicDir, 'manifest.json'), 'utf8'));
  manifest.version = pkg.version;
  await copyDir(publicDir, distDir, ['manifest.json']);
  await fsp.writeFile(resolve(distDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
}

async function copyDir(src, dest, skip = []) {
  await fsp.mkdir(dest, { recursive: true });
  for (const entry of await fsp.readdir(src, { withFileTypes: true })) {
    if (skip.includes(entry.name)) continue;
    const s = resolve(src, entry.name);
    const d = resolve(dest, entry.name);
    if (entry.isDirectory()) await copyDir(s, d);
    else await fsp.copyFile(s, d);
  }
}

async function main() {
  await clean();
  console.log('▶ Building service worker…');
  await build(singleFileConfig({ entry: 'src/background/index.ts', fileName: 'background.js', format: 'es', name: 'AumBackground' }));
  console.log('▶ Building content script…');
  await build(singleFileConfig({ entry: 'src/content/index.tsx', fileName: 'content.js', format: 'iife', name: 'AumContent' }));
  console.log('▶ Building popup…');
  await build(pageConfig('popup'));
  console.log('▶ Building options…');
  await build(pageConfig('options'));
  console.log('▶ Copying public assets…');
  await copyPublic();

  if (!fs.existsSync(resolve(distDir, 'icons', 'icon128.png'))) {
    console.warn('⚠ dist/icons/icon128.png missing — run `npm run icons` to generate icons.');
  }
  console.log('✅ Build complete → dist/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
