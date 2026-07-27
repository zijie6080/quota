import type { MetricAvailability, UsageMetric } from '../types/usage';

/**
 * Fixed status levels derived from remaining quota. These thresholds are NOT
 * user-configurable in v0.1.0. Colour must never be the only signal — every
 * consumer also renders status text / aria-label via {@link statusLabelKey}.
 */
export type StatusLevel = 'normal' | 'warn' | 'alert' | 'critical' | 'exhausted' | 'unknown';

/** Light/dark hex colours per status. Kept in sync with tailwind.config.js. */
export const STATUS_COLORS: Record<StatusLevel, { light: string; dark: string }> = {
  normal: { light: '#2f9e44', dark: '#51cf66' },
  warn: { light: '#e8a400', dark: '#ffd43b' },
  alert: { light: '#e8590c', dark: '#ff922b' },
  critical: { light: '#e03131', dark: '#ff6b6b' },
  exhausted: { light: '#a51111', dark: '#ff5252' },
  unknown: { light: '#868e96', dark: '#adb5bd' },
};

/**
 * Map a remaining percentage (0–100) to a status level using the fixed rules:
 *   > 50            → normal
 *   20 < r ≤ 50     → warn
 *    5 < r ≤ 20     → alert
 *    0 < r ≤ 5      → critical
 *      r = 0        → exhausted
 * Values outside [0,100] or non-finite return 'unknown'.
 */
export function statusFromRemainingPercentage(remaining: number): StatusLevel {
  if (!Number.isFinite(remaining) || remaining < 0 || remaining > 100) return 'unknown';
  if (remaining === 0) return 'exhausted';
  if (remaining <= 5) return 'critical';
  if (remaining <= 20) return 'alert';
  if (remaining <= 50) return 'warn';
  return 'normal';
}

export function statusFromAvailability(a: MetricAvailability | undefined): StatusLevel {
  switch (a) {
    case 'available':
      return 'normal';
    case 'near_limit':
      return 'alert';
    case 'exhausted':
      return 'exhausted';
    default:
      return 'unknown';
  }
}

/** Compute a remaining percentage from a metric when enough data is present. */
export function remainingPercentageOf(metric: UsageMetric): number | undefined {
  if (typeof metric.remainingPercentage === 'number') return metric.remainingPercentage;
  const { totalCount, remainingCount, usedCount } = metric;
  if (typeof totalCount === 'number' && totalCount > 0) {
    if (typeof remainingCount === 'number') return clampPct((remainingCount / totalCount) * 100);
    if (typeof usedCount === 'number') return clampPct(((totalCount - usedCount) / totalCount) * 100);
  }
  return undefined;
}

function clampPct(p: number): number {
  return Math.max(0, Math.min(100, p));
}

/** Derive the display status of a single metric. */
export function statusOfMetric(metric: UsageMetric): StatusLevel {
  const pct = remainingPercentageOf(metric);
  if (typeof pct === 'number') return statusFromRemainingPercentage(pct);
  if (metric.availability) return statusFromAvailability(metric.availability);
  return 'unknown';
}

/** i18n message key describing the status in words (for text + aria-label). */
export function statusLabelKey(level: StatusLevel): string {
  return `status_${level}`;
}
