/**
 * Shared demo cards (DEMO DATA ONLY) used by both the plain screenshot harness
 * and the 1280×800 store-frame harness. Not part of the shipped extension.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { I18nProvider } from '../../src/shared/i18n/react';
import { UsageCard } from '../../src/components/UsageCard/UsageCard';
import { applyTheme } from '../../src/content/mount';
import { CLAUDE_THEME } from '../../src/platforms/claude/theme';
import { CHATGPT_THEME } from '../../src/platforms/chatgpt/theme';
import type { PlatformThemeConfig } from '../../src/shared/types/platform';
import type { UsageMetric } from '../../src/shared/types/usage';
import type { OtherPlatformStatus } from '../../src/components/PlatformSummary/PlatformSummary';

const now = Date.now();
const iso = (mins: number) => new Date(now + mins * 60_000).toISOString();

function m(over: Partial<UsageMetric> & Pick<UsageMetric, 'id' | 'labelKey' | 'valueKind'>): UsageMetric {
  return {
    platformId: 'claude',
    scope: 'subscription',
    updatedAt: new Date(now).toISOString(),
    origin: 'official_page',
    isEstimated: false,
    isManual: false,
    ...over,
  } as UsageMetric;
}

export const claudeMetrics: UsageMetric[] = [
  m({ id: 'session', labelKey: 'claude_session', valueKind: 'remaining_percentage', remainingPercentage: 62, resetAt: iso(138) }),
  m({ id: 'weekly_all', labelKey: 'claude_weekly_all', valueKind: 'remaining_percentage', remainingPercentage: 40 }),
  m({ id: 'weekly_opus', labelKey: 'claude_weekly_opus', valueKind: 'remaining_count', remainingCount: 8 }),
  m({ id: 'credits', labelKey: 'claude_credits', valueKind: 'remaining_count', remainingCount: 120 }),
];

export const chatgptMetrics: UsageMetric[] = [
  m({ id: 'messages', labelKey: 'chatgpt_messages', valueKind: 'remaining_percentage', remainingPercentage: 18, resetAt: iso(45) }),
  m({ id: 'gpt_image', labelKey: 'chatgpt_gpt_image', valueKind: 'used_count', usedCount: 8 }),
  m({ id: 'deep_research', labelKey: 'chatgpt_deep_research', valueKind: 'availability', availability: 'available' }),
];

export const withEstimate: UsageMetric[] = [
  m({ id: 'session', labelKey: 'claude_session', valueKind: 'remaining_percentage', remainingPercentage: 62, resetAt: iso(138) }),
  m({ id: 'weekly_all', labelKey: 'claude_weekly_all', valueKind: 'remaining_percentage', remainingPercentage: 40 }),
  m({ id: 'estimate', labelKey: 'metric_estimated_usage', valueKind: 'used_count', usedCount: 27, isEstimated: true, origin: 'local_estimate' }),
];

export const deepseekApi: UsageMetric[] = [
  m({ id: 'balance_USD', platformId: 'deepseek', scope: 'api', labelKey: 'deepseek_balance', valueKind: 'remaining_money', monetaryValue: 12.4, currency: 'USD', origin: 'official_api' }),
];

function snap(platformId: 'chatgpt' | 'gemini', pct: number) {
  return {
    platformId,
    subscriptionMetrics: [m({ id: 'p', platformId, labelKey: 'metric_generic', valueKind: 'remaining_percentage', remainingPercentage: pct })],
    apiMetrics: [],
    connectionStatus: 'connected' as const,
  };
}
export const others = (): OtherPlatformStatus[] => [
  { platformId: 'chatgpt', nameKey: 'name_chatgpt', snapshot: snap('chatgpt', 72) },
  { platformId: 'gemini', nameKey: 'name_gemini', snapshot: snap('gemini', 18) },
  { platformId: 'deepseek', nameKey: 'name_deepseek', snapshot: null },
];

const noop = () => {};
export function baseProps(size: 'full' | 'compact' | 'mini', subs: UsageMetric[], api: UsageMetric[] = [], showOthers = true, isDark = false) {
  return {
    subscriptionMetrics: subs,
    apiMetrics: api,
    connectionStatus: 'connected' as const,
    others: showOthers ? others() : [],
    isDark,
    now,
    size,
    onSize: noop,
    onRefresh: noop,
    refreshing: false,
    collapsed: false,
    onToggleCollapse: noop,
    showCollapse: false,
  };
}

export function ThemedRoot({
  theme,
  isDark,
  width,
  children,
}: {
  theme: PlatformThemeConfig;
  isDark: boolean;
  width: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) applyTheme(ref.current, theme, isDark);
  }, [theme, isDark]);
  return (
    <div className="aum-root" ref={ref} style={{ width }}>
      {children}
    </div>
  );
}

export { CLAUDE_THEME, CHATGPT_THEME };
