/**
 * Store-frame harness — DEMO DATA ONLY. Renders each screenshot as a polished
 * 1280×800 marketing tile (plus a 1400×560 marquee) so images meet Chrome Web
 * Store size requirements. Not part of the shipped extension.
 */
import { createRoot } from 'react-dom/client';
import type { CSSProperties, ReactNode } from 'react';
import '../../src/styles/card.css';
import { I18nProvider } from '../../src/shared/i18n/react';
import { UsageCard } from '../../src/components/UsageCard/UsageCard';
import {
  ThemedRoot,
  CLAUDE_THEME,
  CHATGPT_THEME,
  baseProps,
  claudeMetrics,
  chatgptMetrics,
  withEstimate,
  deepseekApi,
} from '../demo/cards';

const TILE_BG = 'linear-gradient(135deg, #eef1f7 0%, #e4e8f0 55%, #dfeaf0 100%)';

function Tile({
  id,
  w = 1280,
  h = 800,
  headline,
  sub,
  children,
}: {
  id: string;
  w?: number;
  h?: number;
  headline: string;
  sub: string;
  children: ReactNode;
}) {
  const wrap: CSSProperties = {
    width: w,
    height: h,
    background: TILE_BG,
    display: 'flex',
    alignItems: 'center',
    gap: 48,
    padding: 72,
    boxSizing: 'border-box',
    fontFamily: 'ui-sans-serif, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif',
    overflow: 'hidden',
  };
  return (
    <div id={id} style={wrap}>
      <div style={{ flex: '0 0 42%' }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: '#1f2430', lineHeight: 1.2, letterSpacing: '-0.01em' }}>{headline}</div>
        <div style={{ fontSize: 19, color: '#5b6270', marginTop: 16, lineHeight: 1.5 }}>{sub}</div>
        <div style={{ fontSize: 13, color: '#98a0ad', marginTop: 22 }}>演示数据 · demo data</div>
      </div>
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>{children}</div>
    </div>
  );
}

function SidebarMock({ dark, label, children }: { dark: boolean; label: string; children: ReactNode }) {
  return (
    <div
      style={{
        width: 300,
        background: dark ? '#171717' : '#f5f4ee',
        borderRadius: 16,
        padding: 14,
        boxShadow: '0 18px 50px rgba(20,28,50,.22)',
      }}
    >
      <div
        style={{
          font: dark ? '14px system-ui' : '14px Georgia',
          color: dark ? '#ececec' : '#2c2b28',
          padding: '8px 10px',
          border: `1px solid ${dark ? 'rgba(255,255,255,.12)' : 'rgba(60,50,40,.14)'}`,
          borderRadius: 9,
          marginBottom: 10,
        }}
      >
        ＋ {label}
      </div>
      {children}
    </div>
  );
}

function Float({ children, w = 300 }: { children: ReactNode; w?: number }) {
  return <div style={{ width: w, borderRadius: 14, boxShadow: '0 20px 55px rgba(20,28,50,.28)' }}>{children}</div>;
}

function Shot({ name, maxH = 660 }: { name: string; maxH?: number }) {
  return (
    <img
      src={`shots/${name}`}
      style={{ maxHeight: maxH, maxWidth: '100%', borderRadius: 14, boxShadow: '0 20px 55px rgba(20,28,50,.28)', background: '#fff' }}
    />
  );
}

function App() {
  return (
    <div>
      {/* 01 popup */}
      <Tile id="frame-01" headline="Every platform, one glance" sub="A compact toolbar popup summarises your AI quota and lets you enable a site in one click.">
        <Shot name="01-popup.png" maxH={640} />
      </Tile>

      {/* 02 chatgpt dark sidebar */}
      <I18nProvider language="en">
        <Tile id="frame-02" headline="Embedded in ChatGPT" sub="The quota card sits in the site's own sidebar and matches light or dark theme.">
          <SidebarMock dark label="New chat">
            <ThemedRoot theme={CHATGPT_THEME} isDark width={272}>
              <UsageCard {...baseProps('full', chatgptMetrics, [], true, true)} />
            </ThemedRoot>
          </SidebarMock>
        </Tile>
      </I18nProvider>

      {/* 03 claude light sidebar */}
      <I18nProvider language="en">
        <Tile id="frame-03" headline="Your quota, where you work" sub="See session, weekly and credit limits right inside Claude — no separate dashboard.">
          <SidebarMock dark={false} label="New chat">
            <ThemedRoot theme={CLAUDE_THEME} isDark={false} width={272}>
              <UsageCard {...baseProps('full', claudeMetrics)} />
            </ThemedRoot>
          </SidebarMock>
        </Tile>
      </I18nProvider>

      {/* 04 floating zh with estimate + api */}
      <I18nProvider language="zh_CN">
        <Tile id="frame-04" headline="悬浮卡 · 估算与 API 余额" sub="找不到侧栏锚点时自动降级为可拖拽悬浮卡；估算与手动数据始终清晰标注。">
          <Float>
            <ThemedRoot theme={CLAUDE_THEME} isDark={false} width={300}>
              <UsageCard {...baseProps('full', withEstimate, deepseekApi)} />
            </ThemedRoot>
          </Float>
        </Tile>
      </I18nProvider>

      {/* 05 mini dark */}
      <I18nProvider language="en">
        <Tile id="frame-05" headline="Collapses to a mini card" sub="When the sidebar is collapsed, the card shrinks to a bottom-right mini card.">
          <Float w={240}>
            <ThemedRoot theme={CHATGPT_THEME} isDark width={240}>
              <UsageCard {...baseProps('mini', chatgptMetrics, [], false, true)} />
            </ThemedRoot>
          </Float>
        </Tile>
      </I18nProvider>

      {/* 06 settings */}
      <Tile id="frame-06" headline="Simple, honest settings" sub="Per-platform display mode, size, manual quota, estimation and API keys — all local.">
        <Shot name="06-settings.png" maxH={680} />
      </Tile>

      {/* 07 compact */}
      <I18nProvider language="en">
        <Tile id="frame-07" headline="Three sizes, per platform" sub="Full, compact and mini — saved for each platform automatically.">
          <Float w={236}>
            <ThemedRoot theme={CHATGPT_THEME} isDark={false} width={236}>
              <UsageCard {...baseProps('compact', chatgptMetrics, [], false)} />
            </ThemedRoot>
          </Float>
        </Tile>
      </I18nProvider>

      {/* 08 claude zh */}
      <I18nProvider language="zh_CN">
        <Tile id="frame-08" headline="完整简体中文界面" sub="根据浏览器语言自动切换中英文；深浅色主题、无障碍全面支持。">
          <SidebarMock dark={false} label="新建对话">
            <ThemedRoot theme={CLAUDE_THEME} isDark={false} width={272}>
              <UsageCard {...baseProps('full', claudeMetrics)} />
            </ThemedRoot>
          </SidebarMock>
        </Tile>
      </I18nProvider>

      {/* 09 settings zh */}
      <Tile id="frame-09" headline="设置页 · 仅本地存储" sub="无账号、无服务器、无分析；所有数据仅保存在你的浏览器本地。">
        <Shot name="09-settings-zh.png" maxH={680} />
      </Tile>

      {/* marquee 1400x560 */}
      <I18nProvider language="en">
        <Tile id="frame-marquee" w={1400} h={560} headline="AI Usage Monitor" sub="See your AI subscription quota and API usage inside the sites you use. Local-only, no account, open source.">
          <SidebarMock dark={false} label="New chat">
            <ThemedRoot theme={CLAUDE_THEME} isDark={false} width={272}>
              <UsageCard {...baseProps('full', claudeMetrics)} />
            </ThemedRoot>
          </SidebarMock>
        </Tile>
      </I18nProvider>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
