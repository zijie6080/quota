import type { PlatformDescriptor } from '../../shared/types/platform';
import { CHATGPT_CAPABILITIES } from './capabilities';
import { CHATGPT_THEME } from './theme';
import { ChatgptAdapter } from './adapter';

export const CHATGPT_DESCRIPTOR: PlatformDescriptor = {
  id: 'chatgpt',
  nameKey: 'name_chatgpt',
  domains: ['https://chatgpt.com', 'https://chat.openai.com'],
  matches: ['https://chatgpt.com/*', 'https://chat.openai.com/*'],
  homeUrl: 'https://chatgpt.com/',
  capabilities: CHATGPT_CAPABILITIES,
  subscriptionMetricOrder: ['messages', 'gpt_image', 'deep_research'],
  theme: CHATGPT_THEME,
};

export function createChatgptAdapter() {
  return new ChatgptAdapter(CHATGPT_DESCRIPTOR);
}

export { ChatgptAdapter } from './adapter';
export { parseChatgptUsage } from './parser';
