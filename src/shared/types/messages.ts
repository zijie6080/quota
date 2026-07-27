import type { PlatformId, PlatformUsageSnapshot, UsageMetric } from './usage';
import type { PlatformSettings } from './settings';

/**
 * Strictly-typed message protocol between content scripts, popup/options pages
 * and the background service worker. Every inbound message is validated by
 * {@link isValidMessage} before use — never trust the shape of a runtime message.
 *
 * IMPORTANT: content scripts only ever send a platform id + an operation kind
 * to the worker. API keys never travel to a content script; the worker returns
 * only formatted quota results and non-secret hints (last 4 chars).
 */
export type ContentUiPatch = Partial<
  Pick<PlatformSettings, 'embedMode' | 'defaultSize' | 'collapsed' | 'floatingPosition' | 'preferManual'>
>;

export type ContentToBackground =
  | { type: 'REQUEST_PERMISSION'; platformId: PlatformId }
  | { type: 'GET_CONTENT_STATE'; platformId: PlatformId }
  | { type: 'FETCH_API_USAGE'; platformId: PlatformId }
  | { type: 'REPORT_LOCAL_EVENT'; platformId: PlatformId; kind: string }
  | { type: 'SAVE_UI_STATE'; platformId: PlatformId; patch: ContentUiPatch };

export type PopupToBackground =
  | { type: 'REQUEST_PERMISSION'; platformId: PlatformId }
  | { type: 'DISABLE_PLATFORM'; platformId: PlatformId; removePermission: boolean }
  | { type: 'GET_ALL_STATUS' }
  | { type: 'FETCH_API_USAGE'; platformId: PlatformId };

export type AnyMessage = ContentToBackground | PopupToBackground;

/** Everything a content script needs to render, computed by the worker. */
export interface ContentState {
  settings: PlatformSettings;
  manualMetrics: UsageMetric[];
  /** Display names for manual metrics, keyed by metric id. */
  manualNames: Record<string, string>;
  estimateMetric: UsageMetric | null;
  apiSnapshot: PlatformUsageSnapshot | null;
  apiKeyPresent: boolean;
  otherPlatformsOrder: PlatformId[];
  language: 'auto' | 'en' | 'zh_CN';
}

/** Compact per-platform status for the popup list. */
export interface PopupPlatformStatus {
  platformId: PlatformId;
  enabled: boolean;
  hasPermission: boolean;
  apiKeyLast4?: string;
  apiSnapshot?: PlatformUsageSnapshot | null;
}

export type BackgroundResponse =
  | {
      ok: true;
      granted?: boolean;
      snapshot?: PlatformUsageSnapshot | null;
      contentState?: ContentState;
      statuses?: PopupPlatformStatus[];
    }
  | { ok: false; errorKey: string };

const KNOWN_TYPES = new Set([
  'REQUEST_PERMISSION',
  'GET_CONTENT_STATE',
  'FETCH_API_USAGE',
  'REPORT_LOCAL_EVENT',
  'SAVE_UI_STATE',
  'DISABLE_PLATFORM',
  'GET_ALL_STATUS',
]);

const PLATFORM_IDS = new Set<string>([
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
]);

const ALLOWED_EVENT_KINDS = new Set(['message', 'image_generation', 'file_upload', 'research', 'code_task']);

/**
 * Runtime validation of an inbound message. Rejects unknown types, bad platform
 * ids and malformed payloads. Returns a narrowed type on success.
 */
export function isValidMessage(msg: unknown): msg is AnyMessage {
  if (typeof msg !== 'object' || msg === null) return false;
  const m = msg as Record<string, unknown>;
  if (typeof m.type !== 'string' || !KNOWN_TYPES.has(m.type)) return false;
  if (m.type !== 'GET_ALL_STATUS') {
    if (!PLATFORM_IDS.has(String(m.platformId))) return false;
  }
  if (m.type === 'REPORT_LOCAL_EVENT' && !ALLOWED_EVENT_KINDS.has(String(m.kind))) return false;
  if (m.type === 'DISABLE_PLATFORM' && typeof m.removePermission !== 'boolean') return false;
  if (m.type === 'SAVE_UI_STATE' && (typeof m.patch !== 'object' || m.patch === null)) return false;
  return true;
}

export function isPlatformId(value: unknown): value is PlatformId {
  return typeof value === 'string' && PLATFORM_IDS.has(value);
}
