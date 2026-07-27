import type { PlatformUsageSnapshot } from '../../shared/types/usage';
import { extractByLabels } from '../base/parse-labeled';
import { CLAUDE_LABEL_RULES } from './selectors';

/**
 * Parse Claude subscription usage from a DOM subtree. Returns only the metrics
 * that were actually found and parsed — never placeholders. Content is never
 * read; only short label+value text is inspected by {@link extractByLabels}.
 */
export function parseClaudeUsage(root: ParentNode, now: number = Date.now()): PlatformUsageSnapshot {
  const subscriptionMetrics = extractByLabels('claude', root, CLAUDE_LABEL_RULES, now);
  return {
    platformId: 'claude',
    subscriptionMetrics,
    apiMetrics: [],
    connectionStatus: 'connected',
    updatedAt: new Date(now).toISOString(),
  };
}
