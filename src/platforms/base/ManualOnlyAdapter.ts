import type { EmbedTarget, PlatformThemeConfig } from '../../shared/types/platform';
import type { PlatformUsageSnapshot } from '../../shared/types/usage';
import { BaseAdapter } from './BaseAdapter';
import { DEFAULT_THEME } from './theme';

/**
 * Adapter for platforms that are NOT yet verified for automatic reading. It
 * never fabricates quota: `extractVisibleUsage` reports `unsupported` so the UI
 * shows an honest "auto-read not supported here" state, while manual entry and
 * (opt-in) local estimation remain available. Embedding falls back to the
 * floating card because no verified sidebar anchor exists.
 */
export class ManualOnlyAdapter extends BaseAdapter {
  get id() {
    return this.descriptor.id;
  }

  getThemeConfig(): PlatformThemeConfig {
    return this.descriptor.theme ?? DEFAULT_THEME;
  }

  findEmbedTarget(): EmbedTarget | null {
    return null; // no verified anchor → floating card
  }

  override async extractVisibleUsage(): Promise<PlatformUsageSnapshot | null> {
    return {
      platformId: this.id,
      subscriptionMetrics: [],
      apiMetrics: [],
      connectionStatus: 'unsupported',
    };
  }
}
