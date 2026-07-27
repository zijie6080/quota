import { useEffect, useState } from 'react';
import type { PopupPlatformStatus } from '../shared/types/messages';
import type { PlatformId } from '../shared/types/usage';
import { I18nProvider, useI18n } from '../shared/i18n/react';
import { sendToBackground } from '../shared/messaging';
import { getAllDescriptors, matchPlatform, originPatternsFor, getDescriptor } from '../platforms';
import { loadState } from '../shared/storage/store';
import { shortStatusOf } from '../shared/quota/summary';
import { STATUS_COLORS } from '../shared/quota/status';
import type { MessageKey } from '../shared/i18n/keys';

export function App() {
  const [language, setLanguage] = useState<'auto' | 'en' | 'zh_CN'>('auto');
  useEffect(() => {
    void loadState().then((s) => setLanguage(s.global.language));
  }, []);
  return (
    <I18nProvider language={language}>
      <Popup />
    </I18nProvider>
  );
}

function Popup() {
  const t = useI18n();
  const [statuses, setStatuses] = useState<PopupPlatformStatus[]>([]);
  const [currentPlatform, setCurrentPlatform] = useState<PlatformId | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const res = await sendToBackground({ type: 'GET_ALL_STATUS' });
    if (res.ok && res.statuses) setStatuses(res.statuses);
  };

  useEffect(() => {
    void refresh();
    void (async () => {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.url) setCurrentPlatform(matchPlatform(tab.url));
      } catch {
        /* ignore */
      }
    })();
  }, []);

  const currentStatus = currentPlatform ? statuses.find((s) => s.platformId === currentPlatform) : undefined;
  const needsEnable = Boolean(currentPlatform) && !currentStatus?.hasPermission;

  const enableCurrent = async () => {
    if (!currentPlatform) return;
    setBusy(true);
    try {
      // Request the specific site's origins inside this user gesture, then let
      // the worker register the content script and inject it.
      const granted = await chrome.permissions.request({ origins: originPatternsFor(currentPlatform) }).catch(() => false);
      if (granted) await sendToBackground({ type: 'REQUEST_PERMISSION', platformId: currentPlatform });
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const openSite = (id: PlatformId) => {
    void chrome.tabs.create({ url: getDescriptor(id).homeUrl });
  };

  return (
    <div className="p-3 text-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold">{t.t('app_name')}</span>
        <button
          type="button"
          className="text-xs px-2 py-1 rounded border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10"
          onClick={() => chrome.runtime.openOptionsPage()}
        >
          {t.t('popup_open_settings')}
        </button>
      </div>

      {needsEnable && currentPlatform && (
        <button
          type="button"
          disabled={busy}
          onClick={enableCurrent}
          className="w-full mb-3 rounded-lg bg-blue-600 text-white py-2 font-medium hover:brightness-105 disabled:opacity-60"
        >
          {t.t('enable_on_site')}
        </button>
      )}

      <div className="text-xs uppercase tracking-wide opacity-60 mb-1">{t.t('popup_status_heading')}</div>
      <ul className="flex flex-col">
        {getAllDescriptors().map((d) => {
          const st = statuses.find((s) => s.platformId === d.id);
          return (
            <li key={d.id}>
              <button
                type="button"
                title={t.t('popup_open_site')}
                onClick={() => openSite(d.id)}
                className="w-full flex items-center justify-between py-1.5 px-1 rounded hover:bg-black/5 dark:hover:bg-white/10 text-left"
              >
                <span className="flex items-center gap-2">
                  <StatusDot status={st} />
                  <span>{t.t(d.nameKey as MessageKey)}</span>
                </span>
                <span className="opacity-70 text-xs">
                  <StatusText status={st} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function StatusDot({ status }: { status?: PopupPlatformStatus }) {
  const short = shortStatusOf(status?.apiSnapshot ?? null, status?.apiSnapshot?.connectionStatus);
  const dark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  const color = dark ? STATUS_COLORS[short.status].dark : STATUS_COLORS[short.status].light;
  return <span className="inline-block w-2 h-2 rounded-full" style={{ background: color }} aria-hidden="true" />;
}

function StatusText({ status }: { status?: PopupPlatformStatus }) {
  const t = useI18n();
  if (status?.apiSnapshot?.connectionStatus === 'connected') {
    const short = shortStatusOf(status.apiSnapshot, 'connected');
    if (typeof short.percentage === 'number') return <>{short.percentage}%</>;
    return <>{t.t(short.labelKey as MessageKey)}</>;
  }
  if (status?.enabled && status.hasPermission) return <>{t.t('common_enabled')}</>;
  if (status?.apiKeyLast4) return <>••{status.apiKeyLast4}</>;
  return <>{t.t('short_not_connected')}</>;
}
