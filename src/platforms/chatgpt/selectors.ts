import type { LabelRule } from '../base/parse-labeled';

/** Multi-candidate selectors for chatgpt.com. Best-effort; re-verify live. */
export const CHATGPT_SELECTORS = {
  sidebar: ['nav[aria-label]', 'div#sidebar', 'div[class*="sidebar" i]', 'nav'],
  newChat: [
    'a[href="/"]',
    'a[data-testid="create-new-chat-button"]',
    'button[aria-label*="new chat" i]',
    'a[aria-label*="new chat" i]',
  ],
  loggedIn: [
    'div#prompt-textarea',
    'textarea[data-testid]',
    'button[data-testid="profile-button"]',
    'form[type]',
  ],
  usageContainer: ['div[class*="usage" i]', 'nav[aria-label]'],
};

export const CHATGPT_LABEL_RULES: LabelRule[] = [
  { id: 'messages', labelKey: 'chatgpt_messages', match: ['message', '消息', 'limit', '限制'] },
  { id: 'gpt_image', labelKey: 'chatgpt_gpt_image', match: ['image', '图片', 'dall'] },
  { id: 'deep_research', labelKey: 'chatgpt_deep_research', match: ['deep research', '深度研究', 'research'] },
];
