import type { PlatformCapabilities, PlatformDescriptor, PlatformThemeConfig } from '../../shared/types/platform';
import type { PlatformId } from '../../shared/types/usage';
import { ManualOnlyAdapter } from './ManualOnlyAdapter';
import { makeTheme } from './theme';

/**
 * Build a descriptor for a platform that ships with a base entry only (manual +
 * opt-in estimation), no verified automatic reading. Keeps the capability
 * matrix honest: nothing here is marked `supported` for auto-read.
 */
export function makeBasicDescriptor(opts: {
  id: PlatformId;
  nameKey: string;
  domains: string[];
  homeUrl: string;
  capabilities?: Partial<PlatformCapabilities>;
  theme?: Partial<PlatformThemeConfig>;
}): PlatformDescriptor {
  const capabilities: PlatformCapabilities = {
    subscriptionDom: 'unavailable',
    subscriptionApi: 'unavailable',
    apiBalance: 'unavailable',
    estimate: 'supported',
    manual: 'supported',
    supportsConsumerApiKey: false,
    ...opts.capabilities,
  };
  return {
    id: opts.id,
    nameKey: opts.nameKey,
    domains: opts.domains,
    matches: opts.domains.map((d) => `${d}/*`),
    homeUrl: opts.homeUrl,
    capabilities,
    subscriptionMetricOrder: [],
    theme: makeTheme(opts.theme ?? {}),
  };
}

export function createManualAdapter(descriptor: PlatformDescriptor) {
  return new ManualOnlyAdapter(descriptor);
}
