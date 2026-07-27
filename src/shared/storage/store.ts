import type {
  EstimateConfig,
  EstimateCounters,
  GlobalSettings,
  ManualMetricInput,
  PlatformSettings,
  StorageSchema,
} from '../types/settings';
import type { PlatformId } from '../types/usage';
import { DEFAULT_PLATFORM_SETTINGS, defaultState } from './defaults';
import { migrateState } from './schema';

const STATE_KEY = 'aum:state';

/**
 * Typed accessor for the extension's non-secret state, persisted in
 * chrome.storage.local. Because the storage area is locked to TRUSTED_CONTEXTS
 * (see storage/secrets.ts), only the service worker, popup and options pages
 * use this module — content scripts obtain what they need via messaging.
 */
export async function loadState(): Promise<StorageSchema> {
  const raw = await chrome.storage.local.get(STATE_KEY);
  return migrateState(raw[STATE_KEY]);
}

export async function saveState(state: StorageSchema): Promise<void> {
  await chrome.storage.local.set({ [STATE_KEY]: state });
}

export async function updateState(mutator: (draft: StorageSchema) => void): Promise<StorageSchema> {
  const state = await loadState();
  mutator(state);
  await saveState(state);
  return state;
}

export async function getGlobalSettings(): Promise<GlobalSettings> {
  return (await loadState()).global;
}

export function getPlatformSettings(state: StorageSchema, id: PlatformId): PlatformSettings {
  return { ...DEFAULT_PLATFORM_SETTINGS, ...(state.platforms[id] ?? {}) };
}

export async function getPlatformSettingsAsync(id: PlatformId): Promise<PlatformSettings> {
  return getPlatformSettings(await loadState(), id);
}

export async function setPlatformSettings(id: PlatformId, patch: Partial<PlatformSettings>): Promise<void> {
  await updateState((draft) => {
    draft.platforms[id] = { ...DEFAULT_PLATFORM_SETTINGS, ...(draft.platforms[id] ?? {}), ...patch };
  });
}

export async function getManualMetrics(id: PlatformId): Promise<ManualMetricInput[]> {
  return (await loadState()).manual[id] ?? [];
}

export async function setManualMetrics(id: PlatformId, metrics: ManualMetricInput[]): Promise<void> {
  await updateState((draft) => {
    draft.manual[id] = metrics;
  });
}

export async function getEstimateConfig(id: PlatformId): Promise<EstimateConfig | undefined> {
  return (await loadState()).estimateConfig[id];
}

export async function setEstimateConfig(id: PlatformId, config: EstimateConfig): Promise<void> {
  await updateState((draft) => {
    draft.estimateConfig[id] = config;
  });
}

export async function getEstimateCounters(id: PlatformId): Promise<EstimateCounters | undefined> {
  return (await loadState()).estimateCounters[id];
}

export async function setEstimateCounters(id: PlatformId, counters: EstimateCounters | undefined): Promise<void> {
  await updateState((draft) => {
    if (counters) draft.estimateCounters[id] = counters;
    else delete draft.estimateCounters[id];
  });
}

/** Wipe ALL non-secret local data back to defaults. */
export async function clearAllState(): Promise<void> {
  await saveState(defaultState());
}
