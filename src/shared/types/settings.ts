import type { CardSize, EmbedMode } from './platform';
import type { PlatformId, UsageScope } from './usage';

/** Per-platform user configuration. All fields have safe defaults. */
export interface PlatformSettings {
  enabled: boolean;
  embedMode: EmbedMode;
  defaultSize: CardSize;
  /** Saved floating-card position (viewport-relative, px). */
  floatingPosition?: { x: number; y: number };
  /** Whether the mini floating card is currently collapsed. */
  collapsed: boolean;
  /** Opt-in local estimation enabled for this platform. */
  estimateEnabled: boolean;
  /** When true, keep showing user's manual data even if auto-read recovers. */
  preferManual: boolean;
}

export type EstimatePeriodUnit = 'hour' | 'day' | 'week' | 'month' | 'custom';

export interface ManualMetricInput {
  id: string;
  /** Free-text quota name (user provided). */
  name: string;
  scope: UsageScope;
  totalCount?: number;
  remainingCount?: number;
  usedCount?: number;
  unit?: string;
  period: EstimatePeriodUnit;
  /** ISO-8601 next reset time. */
  nextResetAt?: string;
}

/** Per-event decrement weights for the local estimator. */
export interface EstimateConfig {
  /** Total budget for the current period (count). */
  totalCount?: number;
  period: EstimatePeriodUnit;
  nextResetAt?: string;
  weights: {
    message: number;
    image_generation: number;
    file_upload: number;
    research: number;
    code_task: number;
  };
}

/** Running counters for the current estimation period only (never historical). */
export interface EstimateCounters {
  periodStart: string;
  nextResetAt?: string;
  counts: {
    message: number;
    image_generation: number;
    file_upload: number;
    research: number;
    code_task: number;
  };
  /** Weighted total consumed this period. */
  consumed: number;
}

export interface GlobalSettings {
  /** Ordered platform ids shown as the "three other platforms" strip. */
  otherPlatformsOrder: PlatformId[];
  /** UI language override; 'auto' follows the browser UI language. */
  language: 'auto' | 'en' | 'zh_CN';
}

export interface StorageSchema {
  /** Schema version, for migrations across extension updates. */
  schemaVersion: number;
  global: GlobalSettings;
  platforms: Partial<Record<PlatformId, PlatformSettings>>;
  manual: Partial<Record<PlatformId, ManualMetricInput[]>>;
  estimateConfig: Partial<Record<PlatformId, EstimateConfig>>;
  estimateCounters: Partial<Record<PlatformId, EstimateCounters>>;
}

/**
 * API keys live in a SEPARATE storage namespace that is locked to trusted
 * extension contexts via chrome.storage.local.setAccessLevel(TRUSTED_CONTEXTS),
 * so content scripts can never read it. Only the last 4 characters are ever
 * surfaced to any UI.
 */
export interface ApiKeyRecord {
  /** Full secret — only ever read inside the service worker. */
  secret: string;
  /** Non-secret hint shown in the UI (last 4 chars). */
  last4: string;
  addedAt: string;
}

export interface SecretStorageSchema {
  schemaVersion: number;
  apiKeys: Partial<Record<PlatformId, ApiKeyRecord>>;
}
