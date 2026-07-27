import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlatformAdapter, CardSize } from '../shared/types/platform';
import type { ContentState, ContentUiPatch } from '../shared/types/messages';
import type { PlatformUsageSnapshot } from '../shared/types/usage';
import { I18nProvider } from '../shared/i18n/react';
import { UsageCard } from '../components/UsageCard/UsageCard';
import { useTick } from '../components/useTick';
import { buildDisplaySnapshot, type DisplaySnapshot } from '../shared/quota/merge';
import { sendToBackground } from '../shared/messaging';
import { getDescriptor } from '../platforms';
import { applyTheme } from './mount';
import { decideLayout, placeFloating, placeInSidebar } from './layout-controller';
import { attachDrag } from './drag-controller';
import type { OtherPlatformStatus } from '../components/PlatformSummary/PlatformSummary';

/** Combine DOM-read and API-read auto data into one snapshot (never merged with manual). */
function combineAuto(dom: PlatformUsageSnapshot | null, api: PlatformUsageSnapshot | null): PlatformUsageSnapshot | null {
  if (!dom && !api) return null;
  const subs = dom?.connectionStatus === 'connected' ? dom.subscriptionMetrics : [];
  const apiMetrics = api?.apiMetrics ?? [];
  const connected = subs.length > 0 || apiMetrics.length > 0;
  return {
    platformId: (dom ?? api)!.platformId,
    subscriptionMetrics: subs,
    apiMetrics,
    connectionStatus: connected ? 'connected' : (dom?.connectionStatus ?? api?.connectionStatus ?? 'error'),
    updatedAt: new Date().toISOString(),
  };
}

export function ContentApp({
  adapter,
  host,
  mountEl,
  initial,
}: {
  adapter: PlatformAdapter;
  host: HTMLElement;
  mountEl: HTMLElement;
  initial: ContentState;
}) {
  const now = useTick(1000);
  const descriptor = getDescriptor(adapter.id);

  const [snapshot, setSnapshot] = useState<DisplaySnapshot | null>(null);
  const [isDark, setIsDark] = useState(() => adapter.detectPageContext().isDarkTheme);
  const [size, setSize] = useState<CardSize>(initial.settings.defaultSize);
  const [collapsed, setCollapsed] = useState(initial.settings.collapsed);
  const [embedMode] = useState(initial.settings.embedMode);
  const [preferManual, setPreferManual] = useState(initial.settings.preferManual);
  const [refreshing, setRefreshing] = useState(false);
  const [others, setOthers] = useState<OtherPlatformStatus[]>([]);
  const positionRef = useRef(initial.settings.floatingPosition ?? null);
  const manualNamesRef = useRef<Record<string, string>>(initial.manualNames);
  const lastManualRefresh = useRef(0);

  const saveUi = useCallback(
    (patch: ContentUiPatch) => {
      void sendToBackground({ type: 'SAVE_UI_STATE', platformId: adapter.id, patch });
    },
    [adapter.id],
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      let dom: PlatformUsageSnapshot | null = null;
      try {
        dom = await adapter.extractVisibleUsage();
      } catch {
        dom = null; // never throw into the page
      }
      const res = await sendToBackground({ type: 'GET_CONTENT_STATE', platformId: adapter.id });
      const state: ContentState | undefined = res.ok ? res.contentState : undefined;
      const api = state?.apiSnapshot ?? initial.apiSnapshot;
      const manualMetrics = state?.manualMetrics ?? initial.manualMetrics;
      const estimateMetric = state?.estimateMetric ?? initial.estimateMetric;
      if (state) manualNamesRef.current = state.manualNames;
      const display = buildDisplaySnapshot({
        descriptor,
        auto: combineAuto(dom, api),
        manual: manualMetrics,
        estimate: estimateMetric,
        preferManual,
      });
      setSnapshot(display);
    } finally {
      setRefreshing(false);
    }
  }, [adapter, descriptor, initial, preferManual]);

  const manualRefresh = useCallback(() => {
    const nowTs = Date.now();
    if (nowTs - lastManualRefresh.current < 3000) return; // throttle rapid clicks
    lastManualRefresh.current = nowTs;
    void refresh();
  }, [refresh]);

  // Initial load + 5-minute auto refresh.
  useEffect(() => {
    void refresh();
    const interval = setInterval(() => void refresh(), 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [refresh]);

  // Other-platform strip (top 3, excluding current).
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await sendToBackground({ type: 'GET_ALL_STATUS' });
      if (cancelled || !res.ok || !res.statuses) return;
      const order = initial.otherPlatformsOrder.filter((id) => id !== adapter.id);
      const items: OtherPlatformStatus[] = order.slice(0, 3).map((id) => {
        const st = res.statuses!.find((s) => s.platformId === id);
        return { platformId: id, nameKey: getDescriptor(id).nameKey, snapshot: st?.apiSnapshot ?? null };
      });
      setOthers(items);
    })();
    return () => {
      cancelled = true;
    };
  }, [adapter.id, initial.otherPlatformsOrder]);

  // Page observer: relayout + theme + debounced refresh on SPA changes.
  useEffect(() => {
    let debounce: ReturnType<typeof setTimeout> | null = null;
    const stop = adapter.startPageObserver(() => {
      setIsDark(adapter.detectPageContext().isDarkTheme);
      relayout();
      if (debounce) clearTimeout(debounce);
      debounce = setTimeout(() => void refresh(), 1200);
    });
    const onResize = () => relayout();
    window.addEventListener('resize', onResize);
    return () => {
      stop();
      window.removeEventListener('resize', onResize);
      if (debounce) clearTimeout(debounce);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adapter]);

  // Placement + drag.
  const dragCleanup = useRef<(() => void) | null>(null);
  const relayout = useCallback(() => {
    applyTheme(mountEl, descriptor.theme ?? adapter.getThemeConfig(), adapter.detectPageContext().isDarkTheme);
    const target = adapter.findEmbedTarget();
    const sidebar = adapter.detectSidebarState();
    const decision = decideLayout(embedMode, sidebar, Boolean(target));
    dragCleanup.current?.();
    dragCleanup.current = null;
    if (decision.placement === 'sidebar' && target) {
      placeInSidebar(host, target);
    } else {
      placeFloating(host, positionRef.current);
      const handle = mountEl.querySelector<HTMLElement>('.aum-card');
      if (handle) {
        handle.classList.add('aum-drag-handle');
        dragCleanup.current = attachDrag(handle, host, {
          onEnd: (pos) => {
            positionRef.current = pos;
            saveUi({ floatingPosition: pos });
          },
        });
      }
    }
    return decision;
  }, [adapter, descriptor, embedMode, host, mountEl, saveUi]);

  const [forceMini, setForceMini] = useState(false);
  useEffect(() => {
    const d = relayout();
    setForceMini(d.forceMini);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [relayout, snapshot, size, collapsed]);

  const effectiveSize: CardSize = collapsed || forceMini ? 'mini' : size;
  const isFloating = host.classList.contains('aum-floating');

  const onSize = (s: CardSize) => {
    setSize(s);
    setCollapsed(false);
    saveUi({ defaultSize: s, collapsed: false });
  };
  const onToggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    saveUi({ collapsed: next });
  };

  return (
    <I18nProvider language={initial.language} uiLanguage={undefined}>
      <UsageCard
        subscriptionMetrics={snapshot?.subscriptionMetrics ?? []}
        apiMetrics={snapshot?.apiMetrics ?? []}
        connectionStatus={snapshot?.connectionStatus ?? 'not_connected'}
        autoManualConflict={snapshot?.autoManualConflict ?? false}
        onUseAuto={() => {
          setPreferManual(false);
          saveUi({ preferManual: false });
        }}
        onUseManual={() => {
          setPreferManual(true);
          saveUi({ preferManual: true });
        }}
        manualNames={manualNamesRef.current}
        others={others}
        isDark={isDark}
        now={now}
        size={effectiveSize}
        onSize={onSize}
        onRefresh={manualRefresh}
        refreshing={refreshing}
        collapsed={collapsed}
        onToggleCollapse={onToggleCollapse}
        showCollapse={isFloating}
      />
    </I18nProvider>
  );
}
