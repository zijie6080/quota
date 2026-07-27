/**
 * MAIN-world first-party endpoint bridge — DISABLED in v0.1.0.
 *
 * Some sites expose a first-party endpoint that returns ONLY quota data. Reading
 * it can require running in the page's MAIN world. If ever enabled, this bridge
 * must obey strict rules (documented in docs/privacy/ and SECURITY.md):
 *   - only URLs on an explicit allowlist ({@link ENDPOINT_ALLOWLIST});
 *   - parse only the specific quota fields needed;
 *   - never read/forward request headers, cookies, tokens or chat content;
 *   - never log the raw response or persist it to storage;
 *   - pass only a minimal, structured message to the isolated content script,
 *     validating origin, event name and payload shape.
 *
 * No platform is currently on the allowlist, so no first-party interception
 * happens. This keeps v0.1.0 to official APIs, official page DOM, manual entry
 * and local estimation only.
 */
export const ENDPOINT_ALLOWLIST: readonly string[] = [];

export const PAGE_BRIDGE_ENABLED = ENDPOINT_ALLOWLIST.length > 0;

export interface BridgeMessage {
  source: 'aum-page-bridge';
  metricId: string;
  value: number;
}

/** Validate an inbound bridge message before trusting any field. */
export function isBridgeMessage(data: unknown): data is BridgeMessage {
  if (typeof data !== 'object' || data === null) return false;
  const m = data as Record<string, unknown>;
  return m.source === 'aum-page-bridge' && typeof m.metricId === 'string' && typeof m.value === 'number';
}
