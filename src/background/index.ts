import { isValidMessage, type AnyMessage, type BackgroundResponse } from '../shared/types/messages';
import { isPlatformId } from '../shared/types/messages';
import { lockStorage } from '../shared/storage/secrets';
import {
  buildAllStatus,
  buildContentState,
  disablePlatform,
  enablePlatform,
  handleLocalEvent,
  onPermissionsAdded,
  onPermissionsRemoved,
  reconcileRegistrations,
  saveUiState,
} from './service';
import { fetchApiUsage } from './api-client';

/**
 * Service worker entry point. Locks storage to trusted contexts (so content
 * scripts can never read API keys), reconciles dynamic content scripts on
 * startup/update, and routes validated messages.
 */
async function init(): Promise<void> {
  await lockStorage();
  await reconcileRegistrations();
}

chrome.runtime.onInstalled.addListener(() => {
  void init();
});
chrome.runtime.onStartup.addListener(() => {
  void init();
});
// Also run on first load of the worker.
void init();

// Enabling a site works even if the popup/options page closed when the Chrome
// permission prompt appeared: react to the grant here.
chrome.permissions.onAdded.addListener((perms) => {
  void onPermissionsAdded(perms);
});
chrome.permissions.onRemoved.addListener((perms) => {
  void onPermissionsRemoved(perms);
});

chrome.runtime.onMessage.addListener((raw, sender, sendResponse) => {
  if (!isValidMessage(raw)) {
    sendResponse({ ok: false, errorKey: 'err_fetch_failed' } satisfies BackgroundResponse);
    return false;
  }
  const msg = raw as AnyMessage;
  handleMessage(msg, sender)
    .then(sendResponse)
    .catch(() => sendResponse({ ok: false, errorKey: 'err_fetch_failed' } satisfies BackgroundResponse));
  return true; // async response
});

async function handleMessage(
  msg: AnyMessage,
  sender: chrome.runtime.MessageSender,
): Promise<BackgroundResponse> {
  switch (msg.type) {
    case 'REQUEST_PERMISSION': {
      if (!isPlatformId(msg.platformId)) return { ok: false, errorKey: 'err_fetch_failed' };
      const tabId = sender.tab?.id ?? (await activeTabId());
      const granted = await enablePlatform(msg.platformId, tabId);
      return { ok: true, granted };
    }
    case 'DISABLE_PLATFORM': {
      await disablePlatform(msg.platformId, msg.removePermission);
      return { ok: true };
    }
    case 'GET_CONTENT_STATE': {
      return { ok: true, contentState: await buildContentState(msg.platformId) };
    }
    case 'FETCH_API_USAGE': {
      return { ok: true, snapshot: await fetchApiUsage(msg.platformId) };
    }
    case 'REPORT_LOCAL_EVENT': {
      await handleLocalEvent(msg.platformId, msg.kind);
      return { ok: true };
    }
    case 'SAVE_UI_STATE': {
      await saveUiState(msg.platformId, msg.patch);
      return { ok: true };
    }
    case 'GET_ALL_STATUS': {
      return { ok: true, statuses: await buildAllStatus() };
    }
    default:
      return { ok: false, errorKey: 'err_fetch_failed' };
  }
}

async function activeTabId(): Promise<number | undefined> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab?.id;
  } catch {
    return undefined;
  }
}
