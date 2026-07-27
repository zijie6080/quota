import type { AnyMessage, BackgroundResponse } from '../types/messages';

/**
 * Thin typed wrapper around chrome.runtime.sendMessage for content scripts and
 * extension pages. Never sends secrets — only platform ids + operation kinds.
 */
export async function sendToBackground(message: AnyMessage): Promise<BackgroundResponse> {
  try {
    const res = (await chrome.runtime.sendMessage(message)) as BackgroundResponse | undefined;
    if (!res) return { ok: false, errorKey: 'err_fetch_failed' };
    return res;
  } catch {
    // Service worker asleep / context invalidated — surface a generic failure.
    return { ok: false, errorKey: 'err_fetch_failed' };
  }
}
