import type { ApiKeyRecord, SecretStorageSchema } from '../types/settings';
import type { PlatformId } from '../types/usage';
import { SECRET_SCHEMA_VERSION } from './defaults';

const SECRET_KEY = 'aum:secrets';

/**
 * Secret (API-key) storage. This module MUST only be imported by the background
 * service worker. The full secret never leaves the worker and is never returned
 * to a content script — callers get at most the last-4 hint.
 *
 * chrome.storage.local is locked to TRUSTED_CONTEXTS by {@link lockStorage}, so
 * even the raw storage area is unreadable from content scripts.
 */
export async function lockStorage(): Promise<void> {
  try {
    // Prevent content scripts from reading any of local storage (incl. secrets).
    await chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
  } catch (err) {
    // Older Chrome or unsupported: fail safe by logging, not crashing. The
    // messaging design already keeps secrets out of content scripts.
    console.warn('[AUM] setAccessLevel unavailable:', redactError(err));
  }
}

async function loadSecrets(): Promise<SecretStorageSchema> {
  const raw = await chrome.storage.local.get(SECRET_KEY);
  const value = raw[SECRET_KEY] as SecretStorageSchema | undefined;
  if (!value || typeof value !== 'object') return { schemaVersion: SECRET_SCHEMA_VERSION, apiKeys: {} };
  return { schemaVersion: SECRET_SCHEMA_VERSION, apiKeys: value.apiKeys ?? {} };
}

async function saveSecrets(secrets: SecretStorageSchema): Promise<void> {
  await chrome.storage.local.set({ [SECRET_KEY]: secrets });
}

export async function setApiKey(id: PlatformId, secret: string): Promise<void> {
  const trimmed = secret.trim();
  const record: ApiKeyRecord = {
    secret: trimmed,
    last4: trimmed.slice(-4),
    addedAt: new Date().toISOString(),
  };
  const secrets = await loadSecrets();
  secrets.apiKeys[id] = record;
  await saveSecrets(secrets);
}

/** Background-only: read the full secret to call an official API. */
export async function getApiKeySecret(id: PlatformId): Promise<string | undefined> {
  return (await loadSecrets()).apiKeys[id]?.secret;
}

/** Safe for UI: the last-4 hint, or undefined if no key is stored. */
export async function getApiKeyHint(id: PlatformId): Promise<string | undefined> {
  return (await loadSecrets()).apiKeys[id]?.last4;
}

export async function getAllApiKeyHints(): Promise<Partial<Record<PlatformId, string>>> {
  const secrets = await loadSecrets();
  const hints: Partial<Record<PlatformId, string>> = {};
  for (const [id, rec] of Object.entries(secrets.apiKeys)) {
    if (rec) hints[id as PlatformId] = rec.last4;
  }
  return hints;
}

export async function removeApiKey(id: PlatformId): Promise<void> {
  const secrets = await loadSecrets();
  delete secrets.apiKeys[id];
  await saveSecrets(secrets);
}

export async function clearAllSecrets(): Promise<void> {
  await chrome.storage.local.remove(SECRET_KEY);
}

/**
 * Redact anything that looks like a secret from an error before it is logged or
 * shown. Never let a raw key reach console/logs/UI.
 */
export function redactError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  return msg
    .replace(/sk-[A-Za-z0-9_-]{6,}/g, 'sk-***')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer ***')
    .replace(/(api[_-]?key["'=:\s]+)[A-Za-z0-9._-]{6,}/gi, '$1***');
}
