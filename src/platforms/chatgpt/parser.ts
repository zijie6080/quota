import type { PlatformUsageSnapshot } from '../../shared/types/usage';
import { extractByLabels } from '../base/parse-labeled';
import { CHATGPT_LABEL_RULES } from './selectors';

export function parseChatgptUsage(root: ParentNode, now: number = Date.now()): PlatformUsageSnapshot {
  return {
    platformId: 'chatgpt',
    subscriptionMetrics: extractByLabels('chatgpt', root, CHATGPT_LABEL_RULES, now),
    apiMetrics: [],
    connectionStatus: 'connected',
    updatedAt: new Date(now).toISOString(),
  };
}
