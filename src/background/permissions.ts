import type { PlatformId } from '../shared/types/usage';
import { getDescriptor, originPatternsFor } from '../platforms';

/**
 * Host-permission helpers. Permission REQUESTS must happen during a user gesture
 * — this runs inside the onMessage handler triggered by a popup/content click,
 * which carries gesture eligibility. We only ever request the specific site's
 * origins (never <all_urls>).
 */
export async function requestSitePermission(id: PlatformId): Promise<boolean> {
  const origins = originPatternsFor(id);
  try {
    return await chrome.permissions.request({ origins });
  } catch {
    return false;
  }
}

export async function hasSitePermission(id: PlatformId): Promise<boolean> {
  const origins = originPatternsFor(id);
  try {
    return await chrome.permissions.contains({ origins });
  } catch {
    return false;
  }
}

/** Remove a platform's site permission (used when disabling). */
export async function removeSitePermission(id: PlatformId): Promise<boolean> {
  const origins = originPatternsFor(id);
  try {
    return await chrome.permissions.remove({ origins });
  } catch {
    return false;
  }
}

/** Request the platform's API host permission (e.g. api.deepseek.com). */
export async function requestApiHostPermission(id: PlatformId): Promise<boolean> {
  const pattern = getDescriptor(id).apiHostPermission;
  if (!pattern) return false;
  try {
    return await chrome.permissions.request({ origins: [pattern] });
  } catch {
    return false;
  }
}

export async function hasApiHostPermission(id: PlatformId): Promise<boolean> {
  const pattern = getDescriptor(id).apiHostPermission;
  if (!pattern) return false;
  try {
    return await chrome.permissions.contains({ origins: [pattern] });
  } catch {
    return false;
  }
}
