import type {
  EmbedTarget,
  LoginState,
  PlatformCapabilities,
  PlatformDescriptor,
  PlatformThemeConfig,
  SidebarState,
} from '../../shared/types/platform';
import type { PlatformUsageSnapshot } from '../../shared/types/usage';
import { BaseAdapter } from '../base/BaseAdapter';
import { queryFirst } from '../base/dom';
import { extractByLabels, type LabelRule } from '../base/parse-labeled';
import { makeTheme } from '../base/theme';

export const GEMINI_CAPABILITIES: PlatformCapabilities = {
  subscriptionDom: 'experimental',
  subscriptionApi: 'unavailable',
  apiBalance: 'unavailable',
  estimate: 'supported',
  manual: 'supported',
  supportsConsumerApiKey: false,
};

export const GEMINI_THEME = makeTheme({
  fontFamily:
    '"Google Sans", Roboto, ui-sans-serif, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif',
  fontSizePx: 13,
  background: '#ffffff',
  backgroundDark: '#1e1f20',
  border: 'rgba(0,0,0,0.10)',
  borderDark: 'rgba(255,255,255,0.12)',
  radiusPx: 16,
  paddingPx: 12,
  textColor: '#1f1f1f',
  textColorDark: '#e3e3e3',
  mutedColor: '#5f6368',
  mutedColorDark: '#9aa0a6',
});

const SELECTORS = {
  sidebar: ['[role="navigation"]', 'nav', 'div[class*="sidenav" i]', 'aside'],
  newChat: ['a[aria-label*="new chat" i]', 'button[aria-label*="new chat" i]', 'a[href*="/app"]'],
  loggedIn: ['rich-textarea', 'div[contenteditable="true"]', 'a[aria-label*="Google Account" i]'],
};

const LABEL_RULES: LabelRule[] = [
  { id: 'usage', labelKey: 'gemini_usage', match: ['usage', '用量', 'limit', '限制', 'pro'] },
];

export class GeminiAdapter extends BaseAdapter {
  get id() {
    return 'gemini' as const;
  }

  getThemeConfig(): PlatformThemeConfig {
    return GEMINI_THEME;
  }

  findEmbedTarget(): EmbedTarget | null {
    const sidebar = queryFirst<HTMLElement>(document, SELECTORS.sidebar);
    if (!sidebar) return null;
    const rect = sidebar.getBoundingClientRect();
    if (rect.width < 80 || rect.height === 0) return null;
    const newChat = queryFirst<HTMLElement>(sidebar, SELECTORS.newChat);
    if (newChat?.parentElement) return { element: newChat.parentElement, position: 'after', sidebarWidth: rect.width };
    return { element: sidebar, position: 'prepend', sidebarWidth: rect.width };
  }

  override detectSidebarState(): SidebarState {
    const sidebar = queryFirst<HTMLElement>(document, SELECTORS.sidebar);
    if (!sidebar) return 'unknown';
    const rect = sidebar.getBoundingClientRect();
    return rect.width < 80 || rect.height === 0 ? 'collapsed' : 'expanded';
  }

  override async validateLoginState(): Promise<LoginState> {
    return queryFirst(document, SELECTORS.loggedIn) ? 'logged_in' : 'logged_out';
  }

  override async extractVisibleUsage(): Promise<PlatformUsageSnapshot | null> {
    const login = await this.validateLoginState();
    if (login === 'logged_out') {
      return { platformId: 'gemini', subscriptionMetrics: [], apiMetrics: [], connectionStatus: 'login_required' };
    }
    return {
      platformId: 'gemini',
      subscriptionMetrics: extractByLabels('gemini', document.body, LABEL_RULES),
      apiMetrics: [],
      connectionStatus: 'connected',
      updatedAt: new Date().toISOString(),
    };
  }
}

export const GEMINI_DESCRIPTOR: PlatformDescriptor = {
  id: 'gemini',
  nameKey: 'name_gemini',
  domains: ['https://gemini.google.com'],
  matches: ['https://gemini.google.com/*'],
  homeUrl: 'https://gemini.google.com/app',
  capabilities: GEMINI_CAPABILITIES,
  subscriptionMetricOrder: ['usage'],
  theme: GEMINI_THEME,
};

export function createGeminiAdapter() {
  return new GeminiAdapter(GEMINI_DESCRIPTOR);
}
