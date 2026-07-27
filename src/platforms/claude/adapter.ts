import type {
  EmbedTarget,
  LoginState,
  PlatformThemeConfig,
  SidebarState,
} from '../../shared/types/platform';
import type { PlatformUsageSnapshot } from '../../shared/types/usage';
import { BaseAdapter } from '../base/BaseAdapter';
import { queryFirst } from '../base/dom';
import { CLAUDE_SELECTORS } from './selectors';
import { parseClaudeUsage } from './parser';
import { CLAUDE_THEME } from './theme';

export class ClaudeAdapter extends BaseAdapter {
  get id() {
    return 'claude' as const;
  }

  getThemeConfig(): PlatformThemeConfig {
    return CLAUDE_THEME;
  }

  /** Prefer the natural gap above "New chat" in the left sidebar. */
  findEmbedTarget(): EmbedTarget | null {
    const sidebar = queryFirst<HTMLElement>(document, CLAUDE_SELECTORS.sidebar);
    if (!sidebar || !isVisible(sidebar)) return null;
    const newChat = queryFirst<HTMLElement>(sidebar, CLAUDE_SELECTORS.newChat);
    const width = sidebar.getBoundingClientRect().width;
    if (newChat && newChat.parentElement) {
      return { element: newChat.parentElement, position: 'after', sidebarWidth: width };
    }
    return { element: sidebar, position: 'prepend', sidebarWidth: width };
  }

  override detectSidebarState(): SidebarState {
    const sidebar = queryFirst<HTMLElement>(document, CLAUDE_SELECTORS.sidebar);
    if (!sidebar) return 'unknown';
    const rect = sidebar.getBoundingClientRect();
    if (rect.width < 80 || rect.height === 0 || !isVisible(sidebar)) return 'collapsed';
    return 'expanded';
  }

  override async validateLoginState(): Promise<LoginState> {
    return queryFirst(document, CLAUDE_SELECTORS.loggedIn) ? 'logged_in' : 'logged_out';
  }

  override async extractVisibleUsage(): Promise<PlatformUsageSnapshot | null> {
    const login = await this.validateLoginState();
    if (login === 'logged_out') {
      return { platformId: 'claude', subscriptionMetrics: [], apiMetrics: [], connectionStatus: 'login_required' };
    }
    const container = queryFirst<HTMLElement>(document, CLAUDE_SELECTORS.usageContainer) ?? document.body;
    return parseClaudeUsage(container);
  }
}

function isVisible(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== 'hidden';
}
