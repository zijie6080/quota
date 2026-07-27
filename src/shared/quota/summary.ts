import type { ConnectionStatus, PlatformUsageSnapshot, UsageMetric } from '../types/usage';
import { remainingPercentageOf, statusOfMetric, type StatusLevel } from './status';

export interface ShortStatus {
  /** Percentage when known (0–100), else undefined. */
  percentage?: number;
  /** i18n key for a word status when there is no precise percentage. */
  labelKey: string;
  status: StatusLevel;
}

/** Pick the platform's primary subscription metric (first in preset order). */
export function primaryMetric(snapshot: PlatformUsageSnapshot | null): UsageMetric | null {
  if (!snapshot) return null;
  return snapshot.subscriptionMetrics[0] ?? snapshot.apiMetrics[0] ?? null;
}

/** A compact status used by the popup rows and the "other platforms" strip. */
export function shortStatusOf(
  snapshot: PlatformUsageSnapshot | null,
  connection: ConnectionStatus | undefined,
): ShortStatus {
  if (!snapshot || !connection || connection !== 'connected') {
    return { labelKey: connectionLabelKey(connection), status: 'unknown' };
  }
  const metric = primaryMetric(snapshot);
  if (!metric) return { labelKey: 'status_unavailable', status: 'unknown' };
  const pct = remainingPercentageOf(metric);
  const status = statusOfMetric(metric);
  if (typeof pct === 'number') {
    return { percentage: Math.round(pct), labelKey: 'status_' + status, status };
  }
  // No precise percentage → word status.
  const wordKey =
    status === 'exhausted'
      ? 'short_exhausted'
      : status === 'alert' || status === 'critical'
        ? 'short_tight'
        : status === 'normal'
          ? 'short_available'
          : 'status_unavailable';
  return { labelKey: wordKey, status };
}

function connectionLabelKey(connection: ConnectionStatus | undefined): string {
  switch (connection) {
    case 'not_connected':
      return 'short_not_connected';
    case 'permission_required':
      return 'status_permission_required';
    case 'login_required':
      return 'status_login_required';
    case 'unsupported':
      return 'status_unsupported';
    case 'temporarily_unavailable':
      return 'short_unavailable';
    default:
      return 'short_not_connected';
  }
}
