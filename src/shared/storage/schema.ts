import type { StorageSchema } from '../types/settings';
import { SCHEMA_VERSION, defaultState } from './defaults';

/**
 * Migrate a persisted state blob to the current schema version. Migrations must
 * be additive and never throw — an unreadable/absent blob falls back to
 * defaults. Add a new `case` per version bump.
 */
export function migrateState(raw: unknown): StorageSchema {
  const base = defaultState();
  if (typeof raw !== 'object' || raw === null) return base;
  const state = raw as Partial<StorageSchema> & { schemaVersion?: number };
  const version = typeof state.schemaVersion === 'number' ? state.schemaVersion : 0;

  // Merge known fields defensively; unknown/legacy fields are dropped.
  const migrated: StorageSchema = {
    schemaVersion: SCHEMA_VERSION,
    global: {
      otherPlatformsOrder:
        Array.isArray(state.global?.otherPlatformsOrder) && state.global!.otherPlatformsOrder.length
          ? state.global!.otherPlatformsOrder
          : base.global.otherPlatformsOrder,
      language: state.global?.language ?? base.global.language,
    },
    platforms: isObject(state.platforms) ? (state.platforms as StorageSchema['platforms']) : {},
    manual: isObject(state.manual) ? (state.manual as StorageSchema['manual']) : {},
    estimateConfig: isObject(state.estimateConfig) ? (state.estimateConfig as StorageSchema['estimateConfig']) : {},
    estimateCounters: isObject(state.estimateCounters)
      ? (state.estimateCounters as StorageSchema['estimateCounters'])
      : {},
  };

  // Future version-specific transforms:
  switch (version) {
    case 0:
    case 1:
    default:
      break;
  }
  return migrated;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
