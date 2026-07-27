import { useCallback, useEffect, useState } from 'react';
import type { StorageSchema } from '../shared/types/settings';
import type { PlatformId } from '../shared/types/usage';
import { ALL_PLATFORM_IDS } from '../shared/types/usage';
import { I18nProvider, useI18n } from '../shared/i18n/react';
import type { MessageKey } from '../shared/i18n/keys';
import { loadState, getPlatformSettings } from '../shared/storage/store';
import { updateState } from '../shared/storage/store';
import { getAllApiKeyHints } from '../shared/storage/secrets';
import { getAllDescriptors, getDescriptor, originPatternsFor } from '../platforms';
import { PlatformCard } from './PlatformCard';
import { ClearDataDialog } from './ClearDataDialog';

export function App() {
  const [state, setState] = useState<StorageSchema | null>(null);
  const [hints, setHints] = useState<Partial<Record<PlatformId, string>>>({});
  const [perms, setPerms] = useState<Partial<Record<PlatformId, boolean>>>({});

  const load = useCallback(async () => {
    const [s, h] = await Promise.all([loadState(), getAllApiKeyHints()]);
    const p: Partial<Record<PlatformId, boolean>> = {};
    await Promise.all(
      ALL_PLATFORM_IDS.map(async (id) => {
        p[id] = await chrome.permissions.contains({ origins: originPatternsFor(id) }).catch(() => false);
      }),
    );
    setState(s);
    setHints(h);
    setPerms(p);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!state) return null;
  return (
    <I18nProvider language={state.global.language}>
      <Options state={state} hints={hints} perms={perms} reload={load} />
    </I18nProvider>
  );
}

function Options({
  state,
  hints,
  perms,
  reload,
}: {
  state: StorageSchema;
  hints: Partial<Record<PlatformId, string>>;
  perms: Partial<Record<PlatformId, boolean>>;
  reload: () => void;
}) {
  const t = useI18n();
  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-xl font-semibold mb-1">{t.t('options_title')}</h1>
      <p className="opacity-60 text-sm mb-5">{t.t('app_tagline')}</p>

      <div className="rounded-xl border border-black/10 dark:border-white/10 p-4 mb-4 text-sm">
        <div className="font-medium mb-1">{t.t('options_color_rules')}</div>
        <p className="opacity-75">{t.t('color_rules_body')}</p>
        <ColorLegend />
      </div>

      <h2 className="font-semibold mb-2">{t.t('options_platforms')}</h2>
      {getAllDescriptors().map((d) => (
        <PlatformCard
          key={d.id}
          descriptor={d}
          settings={getPlatformSettings(state, d.id)}
          manual={state.manual[d.id] ?? []}
          estimateConfig={state.estimateConfig[d.id]}
          apiKeyLast4={hints[d.id]}
          hasPermission={perms[d.id] ?? false}
          onChanged={reload}
        />
      ))}

      <OtherOrder order={state.global.otherPlatformsOrder} reload={reload} />

      <section className="rounded-xl border border-black/10 dark:border-white/10 p-4 my-4 text-sm">
        <div className="font-medium mb-1">{t.t('options_about')}</div>
        <p className="opacity-75 mb-3">{t.t('about_body')}</p>
        <div className="flex items-center gap-3">
          <ClearDataDialog onDone={reload} />
        </div>
      </section>

      <footer className="text-xs opacity-50 mt-6">
        <span>{t.t('options_license')}: MIT</span>
      </footer>
    </div>
  );
}

function ColorLegend() {
  const levels: { key: MessageKey; color: string }[] = [
    { key: 'status_normal', color: '#2f9e44' },
    { key: 'status_warn', color: '#e8a400' },
    { key: 'status_alert', color: '#e8590c' },
    { key: 'status_critical', color: '#e03131' },
    { key: 'status_exhausted', color: '#a51111' },
    { key: 'status_unknown', color: '#868e96' },
  ];
  const t = useI18n();
  return (
    <div className="flex flex-wrap gap-3 mt-2">
      {levels.map((l) => (
        <span key={l.key} className="inline-flex items-center gap-1">
          <span className="w-3 h-3 rounded-full" style={{ background: l.color }} />
          <span className="opacity-75">{t.t(l.key)}</span>
        </span>
      ))}
    </div>
  );
}

function OtherOrder({ order, reload }: { order: PlatformId[]; reload: () => void }) {
  const t = useI18n();
  const move = async (index: number, dir: -1 | 1) => {
    const next = [...order];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    const a = next[index];
    const b = next[target];
    if (a === undefined || b === undefined) return;
    next[index] = b;
    next[target] = a;
    await updateState((draft) => {
      draft.global.otherPlatformsOrder = next;
    });
    reload();
  };
  return (
    <section className="rounded-xl border border-black/10 dark:border-white/10 p-4 mb-4 text-sm">
      <div className="font-medium mb-2">{t.t('options_other_order')}</div>
      <ul>
        {order.map((id, i) => (
          <li key={id} className="flex items-center justify-between py-1">
            <span>{t.t(getDescriptor(id).nameKey as MessageKey)}</span>
            <span className="flex gap-1">
              <button type="button" className="px-2 rounded border border-black/10 dark:border-white/15" onClick={() => move(i, -1)} aria-label="up">
                ↑
              </button>
              <button type="button" className="px-2 rounded border border-black/10 dark:border-white/15" onClick={() => move(i, 1)} aria-label="down">
                ↓
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
