import type {
  CleanupFunction,
  EmbedTarget,
  LoginState,
  PageContext,
  PlatformAdapter,
  PlatformDescriptor,
  PlatformThemeConfig,
  SidebarState,
} from '../../shared/types/platform';
import type { PlatformUsageSnapshot } from '../../shared/types/usage';
import { detectDarkTheme, observeSubtree } from './dom';

/**
 * Common adapter behaviour: a debounced page observer plus SPA-navigation
 * detection via location polling (the page's own pushState runs in the MAIN
 * world and is not observable from the isolated content script, so we poll the
 * URL cheaply instead of patching history). Subclasses override the platform-
 * specific pieces.
 */
export abstract class BaseAdapter implements PlatformAdapter {
  abstract readonly id: PlatformAdapter['id'];
  private cleanups: CleanupFunction[] = [];

  constructor(public readonly descriptor: PlatformDescriptor) {}

  abstract getThemeConfig(): PlatformThemeConfig;
  abstract findEmbedTarget(): EmbedTarget | null;

  detectPageContext(): PageContext {
    return {
      platformId: this.id,
      loggedIn: 'unknown',
      isDarkTheme: detectDarkTheme(),
    };
  }

  detectSidebarState(): SidebarState {
    return 'unknown';
  }

  async extractVisibleUsage(): Promise<PlatformUsageSnapshot | null> {
    return null;
  }

  async validateLoginState(): Promise<LoginState> {
    return 'unknown';
  }

  startPageObserver(callback: () => void): CleanupFunction {
    const disconnect = observeSubtree(document.documentElement, callback, 400);
    let lastUrl = location.href;
    const interval = setInterval(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        callback();
      }
    }, 1500);
    const onPop = () => callback();
    window.addEventListener('popstate', onPop);
    const cleanup = () => {
      disconnect();
      clearInterval(interval);
      window.removeEventListener('popstate', onPop);
    };
    this.cleanups.push(cleanup);
    return cleanup;
  }

  dispose(): void {
    for (const c of this.cleanups.splice(0)) {
      try {
        c();
      } catch {
        /* ignore */
      }
    }
  }
}
