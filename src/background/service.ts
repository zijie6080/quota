import type { PlatformId } from '../shared/types/usage';
import type { ContentState, PopupPlatformStatus } from '../shared/types/messages';
import type { UsageMetric } from '../shared/types/usage';
import {
  getEstimateConfig,
  getEstimateCounters,
  getManualMetrics,
  getPlatformSettings,
  getPlatformSettingsAsync,
  loadState,
  setEstimateCounters,
  setPlatformSettings,
} from '../shared/storage/store';
import { getApiKeyHint } from '../shared/storage/secrets';
import { manualToMetric } from '../shared/quota/manual';
import { estimateToMetric, refreshCountersForPeriod, applyEvent } from '../shared/quota/estimate';
import { ALL_PLATFORM_IDS } from '../shared/types/usage';
import { getDescriptor } from '../platforms';
import { fetchApiUsage } from './api-client';
import { hasSitePermission, requestSitePermission } from './permissions';
import {
  injectNow,
  registerPlatformContentScript,
  unregisterPlatformContentScript,
} from './content-registration';

/** Build the per-metric list from a platform's stored manual entries. */
async function manualMetricsFor(id: PlatformId): Promise<{ metrics: UsageMetric[]; names: Record<string, string> }> {
  const inputs = await getManualMetrics(id);
  const metrics = inputs.map((input) => manualToMetric(id, input));
  const names: Record<string, string> = {};
  for (const input of inputs) names[`manual:${input.id}`] = input.name;
  return { metrics, names };
}

/** Compute the opt-in estimate metric, clearing counters if the period ended. */
async function estimateMetricFor(id: PlatformId): Promise<UsageMetric | null> {
  const settings = await getPlatformSettingsAsync(id);
  if (!settings.estimateEnabled) return null;
  const config = await getEstimateConfig(id);
  if (!config) return null;
  const current = await getEstimateCounters(id);
  const refreshed = refreshCountersForPeriod(config, current);
  if (refreshed !== current) await setEstimateCounters(id, refreshed);
  if (!refreshed) return null;
  return estimateToMetric(id, config, refreshed);
}

/** Whether we should attempt an official API fetch for this platform. */
async function apiKeyPresent(id: PlatformId): Promise<boolean> {
  return Boolean(await getApiKeyHint(id));
}

export async function buildContentState(id: PlatformId): Promise<ContentState> {
  const state = await loadState();
  const settings = getPlatformSettings(state, id);
  const [manual, estimateMetric, keyPresent] = await Promise.all([
    manualMetricsFor(id),
    estimateMetricFor(id),
    apiKeyPresent(id),
  ]);
  const canApi = getDescriptor(id).capabilities.apiBalance === 'supported';
  const apiSnapshot = canApi && keyPresent ? await fetchApiUsage(id) : null;
  return {
    settings,
    manualMetrics: manual.metrics,
    manualNames: manual.names,
    estimateMetric,
    apiSnapshot,
    apiKeyPresent: keyPresent,
    otherPlatformsOrder: state.global.otherPlatformsOrder,
    language: state.global.language,
  };
}

export async function buildAllStatus(): Promise<PopupPlatformStatus[]> {
  const out: PopupPlatformStatus[] = [];
  for (const id of ALL_PLATFORM_IDS) {
    const settings = await getPlatformSettingsAsync(id);
    const [hasPermission, last4] = await Promise.all([hasSitePermission(id), getApiKeyHint(id)]);
    const canApi = getDescriptor(id).capabilities.apiBalance === 'supported';
    const apiSnapshot = canApi && last4 ? await fetchApiUsage(id) : null;
    out.push({
      platformId: id,
      enabled: settings.enabled,
      hasPermission,
      ...(last4 ? { apiKeyLast4: last4 } : {}),
      apiSnapshot,
    });
  }
  return out;
}

/** Request permission (idempotent), register the script, inject, enable. */
export async function enablePlatform(id: PlatformId, tabId: number | undefined): Promise<boolean> {
  const granted = await requestSitePermission(id);
  if (!granted) return false;
  await registerPlatformContentScript(id);
  await setPlatformSettings(id, { enabled: true });
  if (typeof tabId === 'number') await injectNow(tabId);
  return true;
}

export async function disablePlatform(id: PlatformId, removePermission: boolean): Promise<void> {
  await unregisterPlatformContentScript(id);
  await setPlatformSettings(id, { enabled: false });
  if (removePermission) {
    const { removeSitePermission } = await import('./permissions');
    await removeSitePermission(id);
  }
}

/** Persist a limited set of UI-state fields on behalf of the content script. */
export async function saveUiState(
  id: PlatformId,
  patch: import('../shared/types/messages').ContentUiPatch,
): Promise<void> {
  const clean: Parameters<typeof setPlatformSettings>[1] = {};
  if (patch.embedMode === 'auto' || patch.embedMode === 'sidebar' || patch.embedMode === 'floating')
    clean.embedMode = patch.embedMode;
  if (patch.defaultSize === 'full' || patch.defaultSize === 'compact' || patch.defaultSize === 'mini')
    clean.defaultSize = patch.defaultSize;
  if (typeof patch.collapsed === 'boolean') clean.collapsed = patch.collapsed;
  if (typeof patch.preferManual === 'boolean') clean.preferManual = patch.preferManual;
  if (
    patch.floatingPosition &&
    typeof patch.floatingPosition.x === 'number' &&
    typeof patch.floatingPosition.y === 'number'
  ) {
    clean.floatingPosition = { x: patch.floatingPosition.x, y: patch.floatingPosition.y };
  }
  await setPlatformSettings(id, clean);
}

export async function handleLocalEvent(id: PlatformId, kind: string): Promise<void> {
  const settings = await getPlatformSettingsAsync(id);
  if (!settings.estimateEnabled) return;
  const config = await getEstimateConfig(id);
  if (!config) return;
  const current = await getEstimateCounters(id);
  const next = applyEvent(config, current, kind as never);
  await setEstimateCounters(id, next);
}

/** Re-register content scripts for all still-enabled + permitted platforms. */
export async function reconcileRegistrations(): Promise<void> {
  for (const id of ALL_PLATFORM_IDS) {
    const settings = await getPlatformSettingsAsync(id);
    const permitted = await hasSitePermission(id);
    if (settings.enabled && permitted) await registerPlatformContentScript(id);
    else await unregisterPlatformContentScript(id);
  }
}
