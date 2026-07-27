import type { EstimateConfig, EstimateCounters } from '../types/settings';
import type { LocalUsageEventKind, PlatformId } from '../types';
import type { UsageMetric } from '../types/usage';
import { isPeriodElapsed } from './reset';

const ZERO_COUNTS = (): EstimateCounters['counts'] => ({
  message: 0,
  image_generation: 0,
  file_upload: 0,
  research: 0,
  code_task: 0,
});

export function createCounters(config: EstimateConfig, now: number = Date.now()): EstimateCounters {
  return {
    periodStart: new Date(now).toISOString(),
    ...(config.nextResetAt ? { nextResetAt: config.nextResetAt } : {}),
    counts: ZERO_COUNTS(),
    consumed: 0,
  };
}

/**
 * Apply a local usage event to the counters. If the current period has already
 * elapsed, counters are cleared first (no historical carry-over — a hard product
 * requirement). Event CONTENT is never inspected; only the event kind matters.
 */
export function applyEvent(
  config: EstimateConfig,
  counters: EstimateCounters | undefined,
  kind: LocalUsageEventKind,
  now: number = Date.now(),
): EstimateCounters {
  let next = counters ?? createCounters(config, now);
  if (isPeriodElapsed(next.nextResetAt, now)) {
    next = createCounters(config, now);
  }
  const weight = config.weights[kind] ?? 0;
  return {
    ...next,
    counts: { ...next.counts, [kind]: next.counts[kind] + 1 },
    consumed: next.consumed + weight,
  };
}

/** Reset counters when the period elapsed; returns cleared counters or the same. */
export function refreshCountersForPeriod(
  config: EstimateConfig,
  counters: EstimateCounters | undefined,
  now: number = Date.now(),
): EstimateCounters | undefined {
  if (!counters) return undefined;
  if (isPeriodElapsed(counters.nextResetAt, now)) return createCounters(config, now);
  return counters;
}

/**
 * Build a single estimated metric from the estimator state. Always flagged
 * `isEstimated: true` and `origin: 'local_estimate'` so the UI can prefix it
 * with "约 / est.".
 */
export function estimateToMetric(
  platformId: PlatformId,
  config: EstimateConfig,
  counters: EstimateCounters,
  now: number = Date.now(),
): UsageMetric {
  const total = config.totalCount;
  const used = Math.round(counters.consumed);
  const remaining = typeof total === 'number' ? Math.max(0, total - used) : undefined;
  return {
    id: 'estimate',
    platformId,
    scope: 'subscription',
    labelKey: 'metric_estimated_usage',
    valueKind: typeof total === 'number' ? 'remaining_count' : 'used_count',
    ...(typeof total === 'number' ? { totalCount: total } : {}),
    ...(typeof remaining === 'number' ? { remainingCount: remaining } : {}),
    usedCount: used,
    ...(counters.nextResetAt ? { resetAt: counters.nextResetAt } : {}),
    updatedAt: new Date(now).toISOString(),
    origin: 'local_estimate',
    isEstimated: true,
    isManual: false,
  };
}
