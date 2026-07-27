import type { PlatformCapabilities } from '../../shared/types/platform';

/**
 * ChatGPT (chatgpt.com). OpenAI does not expose ChatGPT Plus/Pro subscription
 * usage through a public API, and the legacy billing/usage endpoints are not
 * usable with a normal user key. Subscription quota is read from the page
 * (experimental), with manual and opt-in estimation as fallbacks.
 */
export const CHATGPT_CAPABILITIES: PlatformCapabilities = {
  subscriptionDom: 'experimental',
  subscriptionApi: 'unavailable',
  apiBalance: 'unavailable',
  estimate: 'supported',
  manual: 'supported',
  supportsConsumerApiKey: false,
};
