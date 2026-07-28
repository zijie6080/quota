import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { ContentApp } from '../../src/content/ContentApp';
import { CLAUDE_DESCRIPTOR } from '../../src/platforms/claude';
import { CLAUDE_THEME } from '../../src/platforms/claude/theme';
import type { PlatformAdapter } from '../../src/shared/types/platform';
import type { ContentState } from '../../src/shared/types/messages';
import type { PlatformUsageSnapshot } from '../../src/shared/types/usage';

/**
 * Integration test: given an "enabled" content state, ContentApp must actually
 * mount a card into the Shadow DOM (this is the closest automated proof that a
 * card appears after a site is enabled). chrome.runtime messaging is mocked.
 */
const snapshot: PlatformUsageSnapshot = {
  platformId: 'claude',
  subscriptionMetrics: [
    {
      id: 'session',
      platformId: 'claude',
      scope: 'subscription',
      labelKey: 'claude_session',
      valueKind: 'remaining_percentage',
      remainingPercentage: 62,
      updatedAt: new Date().toISOString(),
      origin: 'official_page',
      isEstimated: false,
      isManual: false,
    },
  ],
  apiMetrics: [],
  connectionStatus: 'connected',
};

const contentState: ContentState = {
  settings: { enabled: true, embedMode: 'auto', defaultSize: 'full', collapsed: false, estimateEnabled: false, preferManual: false },
  manualMetrics: [],
  manualNames: {},
  estimateMetric: null,
  apiSnapshot: null,
  apiKeyPresent: false,
  otherPlatformsOrder: ['chatgpt', 'gemini', 'deepseek'],
  language: 'en',
};

const fakeAdapter: PlatformAdapter = {
  id: 'claude',
  descriptor: CLAUDE_DESCRIPTOR,
  detectPageContext: () => ({ platformId: 'claude', loggedIn: 'unknown', isDarkTheme: false }),
  findEmbedTarget: () => null, // no anchor → floating card
  detectSidebarState: () => 'unknown',
  getThemeConfig: () => CLAUDE_THEME,
  extractVisibleUsage: async () => snapshot,
  validateLoginState: async () => 'logged_in',
  startPageObserver: () => () => {},
  dispose: () => {},
};

let root: Root;
let host: HTMLDivElement;
let mountEl: HTMLDivElement;

beforeEach(() => {
  (globalThis as unknown as { chrome: unknown }).chrome = {
    runtime: {
      sendMessage: async (msg: { type: string }) => {
        switch (msg.type) {
          case 'GET_CONTENT_STATE':
            return { ok: true, contentState };
          case 'GET_ALL_STATUS':
            return { ok: true, statuses: [] };
          default:
            return { ok: true };
        }
      },
    },
    i18n: { getUILanguage: () => 'en' },
  };
  document.body.innerHTML = '';
  host = document.createElement('div');
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });
  mountEl = document.createElement('div');
  mountEl.className = 'aum-root';
  shadow.appendChild(mountEl);
  root = createRoot(mountEl);
});

afterEach(() => {
  act(() => root.unmount());
});

async function flush() {
  for (let i = 0; i < 4; i++) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
  }
}

describe('ContentApp mount', () => {
  it('mounts a usage card with the parsed metric into the shadow root', async () => {
    await act(async () => {
      root.render(<ContentApp adapter={fakeAdapter} host={host} mountEl={mountEl} initial={contentState} />);
    });
    await flush();

    expect(mountEl.querySelector('.aum-card')).toBeTruthy();
    // Session label (claude_session → "Session") and its progress bar are shown.
    expect(mountEl.textContent).toContain('Session');
    expect(mountEl.querySelector('.aum-bar-fill')).toBeTruthy();
    // The extension identity badge is present.
    expect(mountEl.textContent).toContain('by AI Usage Monitor');
  });
});
