import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

/**
 * Regression test for the enable flow. The site permission is granted by the
 * popup/options page inside a user gesture; the service worker must NOT call
 * chrome.permissions.request again (no gesture in the worker → it rejects and
 * the whole enable aborts, so no card appears). It must verify with `contains`,
 * register the content script, and inject into matching tabs.
 */
const calls = { request: 0, contains: 0, executeScript: 0, register: 0, tabsQuery: 0 };
let service: typeof import('../../src/background/service');

beforeAll(async () => {
  const store: Record<string, unknown> = {};
  (globalThis as unknown as { chrome: unknown }).chrome = {
    storage: {
      local: {
        get: async (k: string) => ({ [k]: store[k] }),
        set: async (o: Record<string, unknown>) => void Object.assign(store, o),
        remove: async (k: string) => void delete store[k],
        setAccessLevel: async () => {},
      },
    },
    permissions: {
      contains: async () => {
        calls.contains++;
        return true;
      },
      request: async () => {
        calls.request++;
        return true;
      },
      remove: async () => true,
    },
    scripting: {
      getRegisteredContentScripts: async () => [],
      registerContentScripts: async () => void calls.register++,
      updateContentScripts: async () => {},
      unregisterContentScripts: async () => {},
      executeScript: async () => void calls.executeScript++,
    },
    tabs: {
      query: async () => {
        calls.tabsQuery++;
        return [{ id: 1 }];
      },
    },
    i18n: { getUILanguage: () => 'en' },
  };
  service = await import('../../src/background/service');
});

beforeEach(() => {
  calls.request = 0;
  calls.contains = 0;
  calls.executeScript = 0;
  calls.register = 0;
  calls.tabsQuery = 0;
});

describe('enablePlatform', () => {
  it('verifies with contains, never re-requests in the worker, registers + injects', async () => {
    const ok = await service.enablePlatform('claude', undefined);
    expect(ok).toBe(true);
    expect(calls.contains).toBeGreaterThan(0);
    expect(calls.request).toBe(0); // must NOT re-request without a gesture
    expect(calls.register).toBeGreaterThan(0);
    expect(calls.executeScript).toBeGreaterThan(0); // injected into the open tab
  });

  it('injects into a specific tab when a tabId is provided', async () => {
    const ok = await service.enablePlatform('chatgpt', 42);
    expect(ok).toBe(true);
    expect(calls.executeScript).toBe(1);
  });
});

describe('onPermissionsAdded', () => {
  it('registers + enables + injects when a site permission is granted', async () => {
    await service.onPermissionsAdded({ origins: ['https://claude.ai/*'] });
    expect(calls.register).toBeGreaterThan(0);
    expect(calls.executeScript).toBeGreaterThan(0);
  });

  it('ignores unrelated origins', async () => {
    await service.onPermissionsAdded({ origins: ['https://example.com/*'] });
    expect(calls.register).toBe(0);
    expect(calls.executeScript).toBe(0);
  });
});

describe('reconcileRegistrations', () => {
  it('auto-heals a platform whose permission is held but was never finalised', async () => {
    // Mock chrome.permissions.contains returns true and there is no explicit
    // disabled entry, so reconcile should register + enable + inject.
    await service.reconcileRegistrations();
    expect(calls.register).toBeGreaterThan(0);
    expect(calls.executeScript).toBeGreaterThan(0);
  });
});
