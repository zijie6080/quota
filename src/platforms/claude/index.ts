import type { PlatformDescriptor } from '../../shared/types/platform';
import { CLAUDE_CAPABILITIES } from './capabilities';
import { CLAUDE_THEME } from './theme';
import { ClaudeAdapter } from './adapter';

export const CLAUDE_DESCRIPTOR: PlatformDescriptor = {
  id: 'claude',
  nameKey: 'name_claude',
  domains: ['https://claude.ai'],
  matches: ['https://claude.ai/*'],
  homeUrl: 'https://claude.ai/new',
  capabilities: CLAUDE_CAPABILITIES,
  subscriptionMetricOrder: ['session', 'weekly_all', 'weekly_opus', 'credits'],
  theme: CLAUDE_THEME,
};

export function createClaudeAdapter() {
  return new ClaudeAdapter(CLAUDE_DESCRIPTOR);
}

export { ClaudeAdapter } from './adapter';
export { parseClaudeUsage } from './parser';
