/**
 * Unified, strictly-typed usage data model.
 *
 * Every platform adapter must return data shaped as {@link PlatformUsageSnapshot}.
 * Adapters are never allowed to hand arbitrary structures to the UI — this keeps
 * automatic, manual, estimated and API-derived data clearly distinguishable so
 * they can never be silently merged or disguised as one another.
 */

export type PlatformId =
  | 'claude'
  | 'chatgpt'
  | 'gemini'
  | 'deepseek'
  | 'cursor'
  | 'codex'
  | 'kimi'
  | 'doubao'
  | 'qianwen'
  | 'glm'
  | 'yuanbao';

export const ALL_PLATFORM_IDS: readonly PlatformId[] = [
  'claude',
  'chatgpt',
  'gemini',
  'deepseek',
  'cursor',
  'codex',
  'kimi',
  'doubao',
  'qianwen',
  'glm',
  'yuanbao',
];

export type UsageScope = 'subscription' | 'api';

export type MetricValueKind =
  | 'remaining_percentage'
  | 'remaining_count'
  | 'used_count'
  | 'remaining_money'
  | 'used_money'
  | 'availability'
  | 'unknown';

/**
 * Where a metric's value actually came from. Retained internally so estimated
 * data can never be dressed up as official data. The primary card does NOT
 * surface origin labels ("from official API" etc.) by default.
 */
export type DataOrigin =
  | 'official_api'
  | 'official_page'
  | 'first_party_usage_endpoint'
  | 'local_estimate'
  | 'manual';

export type MetricAvailability = 'available' | 'near_limit' | 'exhausted' | 'unknown';

export interface UsageMetric {
  /** Stable, adapter-defined id (used for ordering & React keys). */
  id: string;
  platformId: PlatformId;
  scope: UsageScope;
  /** i18n message key for the metric label. Never a hardcoded display string. */
  labelKey: string;
  valueKind: MetricValueKind;
  remainingPercentage?: number;
  remainingCount?: number;
  usedCount?: number;
  totalCount?: number;
  monetaryValue?: number;
  /** ISO 4217 currency code from the platform. Never auto-converted. */
  currency?: string;
  availability?: MetricAvailability;
  /** ISO-8601 timestamp when the quota window next resets. */
  resetAt?: string;
  /** ISO-8601 timestamp when this value was last obtained. */
  updatedAt: string;
  origin: DataOrigin;
  isEstimated: boolean;
  isManual: boolean;
}

export type ConnectionStatus =
  | 'connected'
  | 'not_connected'
  | 'permission_required'
  | 'login_required'
  | 'unsupported'
  | 'temporarily_unavailable'
  | 'error';

export interface PlatformUsageSnapshot {
  platformId: PlatformId;
  subscriptionPlan?: string;
  subscriptionMetrics: UsageMetric[];
  apiMetrics: UsageMetric[];
  connectionStatus: ConnectionStatus;
  updatedAt?: string;
}
