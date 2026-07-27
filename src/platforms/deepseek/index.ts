import type {
  EmbedTarget,
  PlatformCapabilities,
  PlatformDescriptor,
  PlatformThemeConfig,
} from '../../shared/types/platform';
import type { PlatformUsageSnapshot } from '../../shared/types/usage';
import { BaseAdapter } from '../base/BaseAdapter';
import { queryFirst } from '../base/dom';
import { makeTheme } from '../base/theme';
import { sendToBackground } from '../../shared/messaging';

/**
 * DeepSeek. The chat site (chat.deepseek.com) is pay-as-you-go with no fixed
 * subscription quota widget, so subscription DOM reading is not applicable. The
 * VERIFIED capability is the official API balance, fetched by the background
 * worker via {@link ./api}. A normal user API key works for this endpoint.
 */
export const DEEPSEEK_CAPABILITIES: PlatformCapabilities = {
  subscriptionDom: 'unavailable',
  subscriptionApi: 'unavailable',
  apiBalance: 'supported',
  estimate: 'manual_only',
  manual: 'supported',
  supportsConsumerApiKey: true,
};

export const DEEPSEEK_THEME = makeTheme({
  fontFamily: 'ui-sans-serif, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif',
  background: '#ffffff',
  backgroundDark: '#1c1c1e',
  radiusPx: 10,
  textColor: '#111827',
  textColorDark: '#e5e7eb',
});

export class DeepseekAdapter extends BaseAdapter {
  get id() {
    return 'deepseek' as const;
  }

  getThemeConfig(): PlatformThemeConfig {
    return DEEPSEEK_THEME;
  }

  findEmbedTarget(): EmbedTarget | null {
    const sidebar = queryFirst<HTMLElement>(document, ['nav', 'aside', 'div[class*="sider" i]']);
    if (!sidebar) return null;
    const rect = sidebar.getBoundingClientRect();
    if (rect.width < 80 || rect.height === 0) return null;
    return { element: sidebar, position: 'prepend', sidebarWidth: rect.width };
  }

  override async extractVisibleUsage(): Promise<PlatformUsageSnapshot | null> {
    // No subscription quota surface on the chat site; API balance comes via
    // fetchOfficialUsage. Report "unsupported" for the subscription section.
    return { platformId: 'deepseek', subscriptionMetrics: [], apiMetrics: [], connectionStatus: 'unsupported' };
  }

  /** Ask the background worker to call the official balance API. */
  async fetchOfficialUsage(): Promise<PlatformUsageSnapshot | null> {
    const res = await sendToBackground({ type: 'FETCH_API_USAGE', platformId: 'deepseek' });
    return res.ok ? (res.snapshot ?? null) : null;
  }
}

export const DEEPSEEK_DESCRIPTOR: PlatformDescriptor = {
  id: 'deepseek',
  nameKey: 'name_deepseek',
  domains: ['https://chat.deepseek.com', 'https://platform.deepseek.com'],
  matches: ['https://chat.deepseek.com/*', 'https://platform.deepseek.com/*'],
  homeUrl: 'https://platform.deepseek.com/usage',
  apiHostPermission: 'https://api.deepseek.com/*',
  capabilities: DEEPSEEK_CAPABILITIES,
  subscriptionMetricOrder: [],
  theme: DEEPSEEK_THEME,
};

export function createDeepseekAdapter() {
  return new DeepseekAdapter(DEEPSEEK_DESCRIPTOR);
}

export { parseDeepseekBalance, buildBalanceRequest, DEEPSEEK_BALANCE_URL } from './api';
