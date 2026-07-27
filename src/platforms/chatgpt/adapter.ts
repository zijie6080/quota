import type {
  EmbedTarget,
  LoginState,
  PlatformThemeConfig,
  SidebarState,
} from '../../shared/types/platform';
import type { PlatformUsageSnapshot } from '../../shared/types/usage';
import { BaseAdapter } from '../base/BaseAdapter';
import { queryFirst } from '../base/dom';
import { CHATGPT_SELECTORS } from './selectors';
import { parseChatgptUsage } from './parser';
import { CHATGPT_THEME } from './theme';

export class ChatgptAdapter extends BaseAdapter {
  get id() {
    return 'chatgpt' as const;
  }

  getThemeConfig(): PlatformThemeConfig {
    return CHATGPT_THEME;
  }

  findEmbedTarget(): EmbedTarget | null {
    const sidebar = queryFirst<HTMLElement>(document, CHATGPT_SELECTORS.sidebar);
    if (!sidebar || !isVisible(sidebar)) return null;
    const width = sidebar.getBoundingClientRect().width;
    const newChat = queryFirst<HTMLElement>(sidebar, CHATGPT_SELECTORS.newChat);
    if (newChat?.parentElement) {
      return { element: newChat.parentElement, position: 'after', sidebarWidth: width };
    }
    return { element: sidebar, position: 'prepend', sidebarWidth: width };
  }

  override detectSidebarState(): SidebarState {
    const sidebar = queryFirst<HTMLElement>(document, CHATGPT_SELECTORS.sidebar);
    if (!sidebar) return 'unknown';
    const rect = sidebar.getBoundingClientRect();
    if (rect.width < 80 || rect.height === 0 || !isVisible(sidebar)) return 'collapsed';
    return 'expanded';
  }

  override async validateLoginState(): Promise<LoginState> {
    return queryFirst(document, CHATGPT_SELECTORS.loggedIn) ? 'logged_in' : 'logged_out';
  }

  override async extractVisibleUsage(): Promise<PlatformUsageSnapshot | null> {
    const login = await this.validateLoginState();
    if (login === 'logged_out') {
      return { platformId: 'chatgpt', subscriptionMetrics: [], apiMetrics: [], connectionStatus: 'login_required' };
    }
    return parseChatgptUsage(document.body);
  }
}

function isVisible(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== 'hidden';
}
