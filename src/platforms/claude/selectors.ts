import type { LabelRule } from '../base/parse-labeled';

/**
 * Multi-candidate selectors for claude.ai. These favour semantic/ARIA/structural
 * hooks over volatile class names. They are best-effort and MUST be re-verified
 * against the live site (see docs/manual-testing/claude.md); the adapter fails
 * soft when none match.
 */
export const CLAUDE_SELECTORS = {
  sidebar: [
    'nav[aria-label]',
    'nav[class*="sidebar" i]',
    'div[data-testid="menu-sidebar"]',
    'aside',
  ],
  /** "New chat" anchor near which the card is embedded. */
  newChat: [
    'a[href="/new"]',
    'a[href$="/new"]',
    'a[aria-label*="new chat" i]',
    'button[aria-label*="new chat" i]',
  ],
  /** Elements indicating a logged-in session. */
  loggedIn: [
    'div[contenteditable="true"]',
    'button[aria-label*="profile" i]',
    'nav[aria-label]',
  ],
  /** Where a usage/plan widget may live (footer of the sidebar / account menu). */
  usageContainer: [
    'div[data-testid*="usage" i]',
    'div[class*="usage" i]',
    'nav[aria-label]',
  ],
};

/** Label rules for the generic parser. Order matches the preset metric order. */
export const CLAUDE_LABEL_RULES: LabelRule[] = [
  { id: 'session', labelKey: 'claude_session', match: ['session', '会话', '5-hour', '5 小时'] },
  { id: 'weekly_all', labelKey: 'claude_weekly_all', match: ['weekly', '每周', 'all models', '全部模型'] },
  { id: 'weekly_opus', labelKey: 'claude_weekly_opus', match: ['opus'] },
  { id: 'credits', labelKey: 'claude_credits', match: ['credit', '点数', '额度点'] },
];
