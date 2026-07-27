import type { PlatformDescriptor } from '../types/platform';
import type { ConnectionStatus, PlatformUsageSnapshot, UsageMetric } from '../types/usage';
import { orderByPreset } from './ordering';

export interface DisplayInputs {
  descriptor: PlatformDescriptor;
  /** Fresh auto-read snapshot (DOM/API). Null when the auto read failed. */
  auto: PlatformUsageSnapshot | null;
  /** User's manual metrics (already converted). */
  manual: UsageMetric[];
  /** Opt-in local estimate metric, if estimation is enabled. */
  estimate?: UsageMetric | null;
  /** User setting: keep manual data even when auto-read is available. */
  preferManual: boolean;
}

export interface DisplaySnapshot {
  subscriptionMetrics: UsageMetric[];
  apiMetrics: UsageMetric[];
  connectionStatus: ConnectionStatus;
  /** True when both fresh auto data and manual data exist for subscription. */
  autoManualConflict: boolean;
  /** Which source is currently driving the subscription section. */
  activeSource: 'auto' | 'manual' | 'estimate' | 'none';
  updatedAt?: string;
}

/**
 * Combine the available data sources into a single display snapshot WITHOUT ever
 * merging their identities. Key guarantees:
 *  - A failed auto read ({@link DisplayInputs.auto} = null) contributes no stale
 *    auto data; only manual/estimate survive.
 *  - Manual data always keeps its manual identity; it is never relabelled auto.
 *  - Estimate metrics are only shown when estimation is enabled (caller passes
 *    the metric) and are always kept distinct.
 */
export function buildDisplaySnapshot(input: DisplayInputs): DisplaySnapshot {
  const { descriptor, auto, manual, estimate, preferManual } = input;
  const connected = auto?.connectionStatus === 'connected';
  const autoSubs = connected ? auto!.subscriptionMetrics : [];
  const manualSubs = manual.filter((m) => m.scope === 'subscription');
  const manualApi = manual.filter((m) => m.scope === 'api');
  const autoApi = auto ? auto.apiMetrics : [];

  let primary: UsageMetric[];
  let activeSource: DisplaySnapshot['activeSource'];
  if (preferManual && manualSubs.length > 0) {
    primary = manualSubs;
    activeSource = 'manual';
  } else if (autoSubs.length > 0) {
    primary = autoSubs;
    activeSource = 'auto';
  } else if (manualSubs.length > 0) {
    primary = manualSubs;
    activeSource = 'manual';
  } else if (estimate) {
    primary = [estimate];
    activeSource = 'estimate';
  } else {
    primary = [];
    activeSource = 'none';
  }

  // Append the estimate as an extra distinct row when it is not already primary.
  const subscriptionMetrics = orderByPreset(
    estimate && activeSource !== 'estimate' ? [...primary, estimate] : primary,
    descriptor.subscriptionMetricOrder,
  );

  const connectionStatus: ConnectionStatus = auto
    ? auto.connectionStatus
    : manualSubs.length + manualApi.length > 0
      ? 'not_connected'
      : 'not_connected';

  return {
    subscriptionMetrics,
    apiMetrics: [...autoApi, ...manualApi],
    connectionStatus,
    autoManualConflict: autoSubs.length > 0 && manualSubs.length > 0,
    activeSource,
    ...(auto?.updatedAt ? { updatedAt: auto.updatedAt } : {}),
  };
}
