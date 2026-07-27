import type { PlatformCapabilities } from '../../shared/types/platform';

/**
 * Claude (claude.ai). Anthropic does not expose a public per-user subscription
 * usage API, and API-token usage is only available via the org/Admin API (an
 * admin key), so a normal user API key cannot read usage. Subscription quota is
 * therefore read from the visible page (experimental — needs live DOM tuning),
 * with manual entry and opt-in local estimation as reliable fallbacks.
 */
export const CLAUDE_CAPABILITIES: PlatformCapabilities = {
  subscriptionDom: 'experimental',
  subscriptionApi: 'unavailable',
  apiBalance: 'unavailable',
  estimate: 'supported',
  manual: 'supported',
  supportsConsumerApiKey: false,
};
