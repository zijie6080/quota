import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

/**
 * Base Vite config shared by the popup and options builds (regular extension
 * pages). The background service worker and the content script are built as
 * self-contained single-file bundles by scripts/build.mjs. Nothing in this
 * project loads code from a remote origin — every executable byte ships inside
 * the packaged extension.
 */
export const sharedAlias = {
  '@shared': fileURLToPath(new URL('./src/shared', import.meta.url)),
  '@platforms': fileURLToPath(new URL('./src/platforms', import.meta.url)),
  '@components': fileURLToPath(new URL('./src/components', import.meta.url)),
};

export default defineConfig({
  plugins: [react()],
  resolve: { alias: sharedAlias },
});
