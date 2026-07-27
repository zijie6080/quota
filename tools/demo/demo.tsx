/**
 * Screenshot harness — DEMO DATA ONLY. This page is NOT part of the shipped
 * extension. It is built to a scratch directory and rendered by Playwright to
 * produce store screenshots. All numbers here are illustrative demo values.
 */
import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/styles/card.css';
import { I18nProvider } from '../../src/shared/i18n/react';
import { UsageCard } from '../../src/components/UsageCard/UsageCard';
import { applyTheme } from '../../src/content/mount';
import { CLAUDE_THEME } from '../../src/platforms/claude/theme';
import { CHATGPT_THEME } from '../../src/platforms/chatgpt/theme';
import type { PlatformThemeConfig } from '../../src/shared/types/platform';
import type { UsageMetric } from '../../src/shared/types/usage';
import type { OtherPlatformStatus } from '../../src/components/PlatformSummary/PlatformSummary';

const now = Date.now();
const iso = (minsFromNow: number) => new Date(now + minsFromNow * 60_000).toISOString();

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

const claudeMetrics: UsageMetric[] = [
  m({ id: 'session', labelKey: 'claude_session', valueKind: 'remaining_percentage', remainingPercentage: 62, resetAt: iso(138) }),
  m({ id: 'weekly_all', labelKey: 'claude_weekly_all', valueKind: 'remaining_percentage', remainingPercentage: 40 }),
  m({ id: 'weekly_opus', labelKey: 'claude_weekly_opus', valueKind: 'remaining_count', remainingCount: 8 }),
  m({ id: 'credits', labelKey: 'claude_credits', valueKind: 'remaining_count', remainingCount: 120 }),
];

const chatgptMetrics: UsageMetric[] = [
  m({ id: 'messages', labelKey: 'chatgpt_messages', valueKind: 'remaining_percentage', remainingPercentage: 18, resetAt: iso(45) }),
  m({ id: 'gpt_image', labelKey: 'chatgpt_gpt_image', valueKind: 'used_count', usedCount: 8 }),
  m({ id: 'deep_research', labelKey: 'chatgpt_deep_research', valueKind: 'availability', availability: 'available' }),
];

const withEstimate: UsageMetric[] = [
  m({ id: 'session', labelKey: 'claude_session', valueKind: 'remaining_percentage', remainingPercentage: 62, resetAt: iso(138) }),
  m({ id: 'weekly_all', labelKey: 'claude_weekly_all', valueKind: 'remaining_percentage', remainingPercentage: 40 }),
  m({ id: 'estimate', labelKey: 'metric_estimated_usage', valueKind: 'used_count', usedCount: 27, isEstimated: true, origin: 'local_estimate' }),
];

const deepseekApi: UsageMetric[] = [
  m({ id: 'balance_USD', platformId: 'deepseek', scope: 'api', labelKey: 'deepseek_balance', valueKind: 'remaining_money', monetaryValue: 12.4, currency: 'USD', origin: 'official_api' }),
];

const others = (): OtherPlatformStatus[] => [
  { platformId: 'chatgpt', nameKey: 'name_chatgpt', snapshot: mkSnap('chatgpt', 72) },
  { platformId: 'gemini', nameKey: 'name_gemini', snapshot: mkSnap('gemini', 18) },
  { platformId: 'deepseek', nameKey: 'name_deepseek', snapshot: null },
];

function mkSnap(platformId: 'chatgpt' | 'gemini', pct: number) {
  return {
    platformId,
    subscriptionMetrics: [m({ id: 'p', platformId, labelKey: 'metric_generic', valueKind: 'remaining_percentage', remainingPercentage: pct })],
    apiMetrics: [],
    connectionStatus: 'connected' as const,
  };
}

function Panel({
  id,
  title,
  theme,
  isDark,
  frame,
  children,
}: {
  id: string;
  title: string;
  theme: PlatformThemeConfig;
  isDark: boolean;
  frame: React.CSSProperties;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) applyTheme(ref.current, theme, isDark);
  }, [theme, isDark]);
  return (
    <div style={{ margin: 16 }}>
      <div style={{ font: '12px system-ui', opacity: 0.6, marginBottom: 6 }}>{title}</div>
      <div id={id} style={frame}>
        <div className="aum-root" ref={ref}>
          {children}
        </div>
      </div>
    </div>
  );
}

const noop = () => {};

function cardProps(size: 'full' | 'compact' | 'mini', subs: UsageMetric[], api: UsageMetric[] = [], showOthers = true) {
  return {
    subscriptionMetrics: subs,
    apiMetrics: api,
    connectionStatus: 'connected' as const,
    others: showOthers ? others() : [],
    isDark: false,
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

function App() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', background: '#e9eaee', padding: 16, minHeight: '100vh' }}>
      {/* 1. Claude sidebar embed (light, EN) */}
      <I18nProvider language="en">
        <Panel id="shot-claude" title="Claude — sidebar embed (EN)" theme={CLAUDE_THEME} isDark={false} frame={{ width: 272, background: '#f5f4ee', borderRadius: 12, padding: 12, boxShadow: '0 1px 0 rgba(0,0,0,.06)' }}>
          <div style={{ font: '13px Georgia', color: '#2c2b28', padding: '6px 8px', border: '1px solid rgba(60,50,40,.14)', borderRadius: 8, marginBottom: 8 }}>＋ New chat</div>
          <UsageCard {...cardProps('full', claudeMetrics)} isDark={false} />
        </Panel>
      </I18nProvider>

      {/* 2. ChatGPT sidebar embed (dark, EN) */}
      <I18nProvider language="en">
        <Panel id="shot-chatgpt" title="ChatGPT — sidebar embed, dark (EN)" theme={CHATGPT_THEME} isDark={true} frame={{ width: 272, background: '#171717', borderRadius: 12, padding: 12 }}>
          <div style={{ font: '13px system-ui', color: '#ececec', padding: '6px 8px', border: '1px solid rgba(255,255,255,.12)', borderRadius: 8, marginBottom: 8 }}>＋ New chat</div>
          <UsageCard {...cardProps('full', chatgptMetrics)} isDark={true} />
        </Panel>
      </I18nProvider>

      {/* 3. Floating full card (ZH, light) with estimate + API balance */}
      <I18nProvider language="zh_CN">
        <Panel id="shot-floating" title="悬浮完整卡（含估算 + API 余额）" theme={CLAUDE_THEME} isDark={false} frame={{ width: 288, background: '#fff', borderRadius: 12, boxShadow: '0 6px 24px rgba(0,0,0,.18)' }}>
          <UsageCard {...cardProps('full', withEstimate, deepseekApi)} isDark={false} />
        </Panel>
      </I18nProvider>

      {/* 4. Compact (EN) */}
      <I18nProvider language="en">
        <Panel id="shot-compact" title="Compact card (EN)" theme={CHATGPT_THEME} isDark={false} frame={{ width: 224, background: '#fff', borderRadius: 12, boxShadow: '0 6px 24px rgba(0,0,0,.14)' }}>
          <UsageCard {...cardProps('compact', chatgptMetrics, [], false)} isDark={false} />
        </Panel>
      </I18nProvider>

      {/* 5. Mini (dark) */}
      <I18nProvider language="en">
        <Panel id="shot-mini" title="Mini card, dark (EN)" theme={CHATGPT_THEME} isDark={true} frame={{ width: 224, background: '#171717', borderRadius: 12, boxShadow: '0 6px 24px rgba(0,0,0,.3)' }}>
          <UsageCard {...cardProps('mini', chatgptMetrics, [], false)} isDark={true} />
        </Panel>
      </I18nProvider>

      {/* 6. Claude full ZH (language coverage) */}
      <I18nProvider language="zh_CN">
        <Panel id="shot-claude-zh" title="Claude 侧栏嵌入（中文）" theme={CLAUDE_THEME} isDark={false} frame={{ width: 272, background: '#f5f4ee', borderRadius: 12, padding: 12 }}>
          <div style={{ font: '13px Georgia', color: '#2c2b28', padding: '6px 8px', border: '1px solid rgba(60,50,40,.14)', borderRadius: 8, marginBottom: 8 }}>＋ 新建对话</div>
          <UsageCard {...cardProps('full', claudeMetrics)} isDark={false} />
        </Panel>
      </I18nProvider>

      <div style={{ position: 'fixed', bottom: 8, right: 12, font: '11px system-ui', color: '#888' }}>演示数据 · Demo data</div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
