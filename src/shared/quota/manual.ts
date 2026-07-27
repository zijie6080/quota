import type { ManualMetricInput } from '../types/settings';
import type { PlatformId, UsageMetric } from '../types/usage';

/**
 * Convert a user's manual quota entry into a UsageMetric, tagged `isManual` with
 * origin `manual`. Manual data must never be presented as automatically read.
 */
export function manualToMetric(
  platformId: PlatformId,
  input: ManualMetricInput,
  now: number = Date.now(),
): UsageMetric {
  const hasTotal = typeof input.totalCount === 'number' && input.totalCount > 0;
  const hasRemaining = typeof input.remainingCount === 'number';
  const hasUsed = typeof input.usedCount === 'number';

  let valueKind: UsageMetric['valueKind'] = 'unknown';
  if (hasTotal && (hasRemaining || hasUsed)) valueKind = 'remaining_percentage';
  else if (hasRemaining) valueKind = 'remaining_count';
  else if (hasUsed) valueKind = 'used_count';

  return {
    id: `manual:${input.id}`,
    platformId,
    scope: input.scope,
    labelKey: 'metric_manual', // display name comes from input.name via metadata
    valueKind,
    ...(hasTotal ? { totalCount: input.totalCount } : {}),
    ...(hasRemaining ? { remainingCount: input.remainingCount } : {}),
    ...(hasUsed ? { usedCount: input.usedCount } : {}),
    ...(input.nextResetAt ? { resetAt: input.nextResetAt } : {}),
    updatedAt: new Date(now).toISOString(),
    origin: 'manual',
    isManual: true,
    isEstimated: false,
  };
}
