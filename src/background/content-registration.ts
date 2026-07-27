import type { PlatformId } from '../shared/types/usage';
import { getDescriptor } from '../platforms';

/**
 * Dynamically register/unregister the content script for a platform via
 * chrome.scripting. Registration only succeeds where the extension already has
 * host permission (granted at runtime), so a platform's script exists only
 * while the user keeps it enabled.
 */
function scriptId(id: PlatformId): string {
  return `aum-content-${id}`;
}

export async function registerPlatformContentScript(id: PlatformId): Promise<void> {
  const descriptor = getDescriptor(id);
  const existing = await safeGetRegistered(id);
  const script = {
    id: scriptId(id),
    js: ['content.js'],
    matches: descriptor.matches,
    runAt: 'document_idle' as const,
    world: 'ISOLATED' as const,
    persistAcrossSessions: true,
  };
  try {
    if (existing) {
      await chrome.scripting.updateContentScripts([script]);
    } else {
      await chrome.scripting.registerContentScripts([script]);
    }
  } catch (err) {
    console.warn('[AUM] registerContentScripts failed:', String(err));
  }
}

export async function unregisterPlatformContentScript(id: PlatformId): Promise<void> {
  try {
    if (await safeGetRegistered(id)) {
      await chrome.scripting.unregisterContentScripts({ ids: [scriptId(id)] });
    }
  } catch (err) {
    console.warn('[AUM] unregisterContentScripts failed:', String(err));
  }
}

async function safeGetRegistered(id: PlatformId): Promise<boolean> {
  try {
    const scripts = await chrome.scripting.getRegisteredContentScripts({ ids: [scriptId(id)] });
    return scripts.length > 0;
  } catch {
    return false;
  }
}

/** Inject the content script immediately into a tab (no reload needed). */
export async function injectNow(tabId: number): Promise<void> {
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
  } catch (err) {
    console.warn('[AUM] executeScript failed:', String(err));
  }
}
