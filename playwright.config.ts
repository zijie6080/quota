import { defineConfig } from '@playwright/test';

/**
 * Playwright configuration for loading the built MV3 extension into a
 * persistent Chromium context. The build must exist in `dist/` before running
 * (`npm run build`). Tests use local fixture pages only — never real accounts.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  reporter: [['list']],
  use: {
    // Extension loading requires a persistent context; configured per-test.
    trace: 'off',
  },
});
