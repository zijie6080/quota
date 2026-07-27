import type { PlatformUsageSnapshot } from '../types/usage';

/**
 * Demo snapshots for local development and store screenshots ONLY.
 *
 * This module is compiled OUT of production builds: every export is guarded by
 * the `__DEV_DEMO__` compile-time flag, which scripts/build.mjs defines as
 * `false` for production. `check-no-demo.mjs` fails the build if demo markers
 * leak into dist/. Never call these from normal runtime code paths.
 */
export const DEMO_ENABLED: boolean = typeof __DEV_DEMO__ !== 'undefined' ? __DEV_DEMO__ : false;

export function getDemoSnapshot(): PlatformUsageSnapshot | null {
  if (!DEMO_ENABLED) return null;
  const now = new Date().toISOString();
  return {
    platformId: 'claude',
    subscriptionPlan: 'Demo',
    connectionStatus: 'connected',
    updatedAt: now,
    subscriptionMetrics: [
      {
        id: 'session',
        platformId: 'claude',
        scope: 'subscription',
        labelKey: 'claude_session',
        valueKind: 'remaining_percentage',
        remainingPercentage: 62,
        updatedAt: now,
        origin: 'official_page',
        isEstimated: false,
        isManual: false,
      },
    ],
    apiMetrics: [],
  };
}
