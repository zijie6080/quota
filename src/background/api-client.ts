import type { PlatformId } from '../shared/types/usage';
import type { PlatformUsageSnapshot } from '../shared/types/usage';
import { getApiKeySecret, redactError } from '../shared/storage/secrets';
import { hasApiHostPermission } from './permissions';
import { buildBalanceRequest, parseDeepseekBalance } from '../platforms/deepseek/api';

/**
 * Official-API client. Runs ONLY in the service worker. It reads the secret
 * locally, calls the official platform HTTPS endpoint, and returns a formatted
 * snapshot — the secret is never returned to any caller. Errors are redacted
 * before they can reach a log or the UI.
 */
export async function fetchApiUsage(id: PlatformId): Promise<PlatformUsageSnapshot | null> {
  try {
    switch (id) {
      case 'deepseek':
        return await fetchDeepseek();
      default:
        // No consumer-key usage endpoint for other platforms (see capability matrix).
        return { platformId: id, subscriptionMetrics: [], apiMetrics: [], connectionStatus: 'unsupported' };
    }
  } catch (err) {
    console.warn(`[AUM] fetchApiUsage(${id}) failed:`, redactError(err));
    return { platformId: id, subscriptionMetrics: [], apiMetrics: [], connectionStatus: 'error' };
  }
}

async function fetchDeepseek(): Promise<PlatformUsageSnapshot> {
  const secret = await getApiKeySecret('deepseek');
  if (!secret) {
    return { platformId: 'deepseek', subscriptionMetrics: [], apiMetrics: [], connectionStatus: 'not_connected' };
  }
  if (!(await hasApiHostPermission('deepseek'))) {
    return { platformId: 'deepseek', subscriptionMetrics: [], apiMetrics: [], connectionStatus: 'permission_required' };
  }
  const { url, init } = buildBalanceRequest(secret);
  const res = await fetch(url, init);
  if (res.status === 401 || res.status === 403) {
    return { platformId: 'deepseek', subscriptionMetrics: [], apiMetrics: [], connectionStatus: 'error' };
  }
  if (!res.ok) {
    return { platformId: 'deepseek', subscriptionMetrics: [], apiMetrics: [], connectionStatus: 'temporarily_unavailable' };
  }
  const json: unknown = await res.json();
  return parseDeepseekBalance(json);
}
