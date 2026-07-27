import type { GlobalSettings, PlatformSettings, StorageSchema } from '../types/settings';
import { ALL_PLATFORM_IDS } from '../types/usage';

export const SCHEMA_VERSION = 1;
export const SECRET_SCHEMA_VERSION = 1;

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  enabled: false,
  embedMode: 'auto',
  defaultSize: 'full',
  collapsed: false,
  estimateEnabled: false,
  preferManual: false,
};

export const DEFAULT_GLOBAL_SETTINGS: GlobalSettings = {
  // Sensible default order for the "other platforms" strip; user can reorder.
  otherPlatformsOrder: [...ALL_PLATFORM_IDS],
  language: 'auto',
};

export function defaultState(): StorageSchema {
  return {
    schemaVersion: SCHEMA_VERSION,
    global: { ...DEFAULT_GLOBAL_SETTINGS, otherPlatformsOrder: [...DEFAULT_GLOBAL_SETTINGS.otherPlatformsOrder] },
    platforms: {},
    manual: {},
    estimateConfig: {},
    estimateCounters: {},
  };
}
