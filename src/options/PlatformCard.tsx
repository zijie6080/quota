import { useState } from 'react';
import type { PlatformDescriptor, CardSize, EmbedMode } from '../shared/types/platform';
import type { PlatformSettings, ManualMetricInput, EstimateConfig } from '../shared/types/settings';
import { useI18n } from '../shared/i18n/react';
import type { MessageKey } from '../shared/i18n/keys';
import { sendToBackground } from '../shared/messaging';
import {
  setPlatformSettings,
  setManualMetrics,
  setEstimateConfig,
} from '../shared/storage/store';
import { setApiKey, removeApiKey } from '../shared/storage/secrets';
import { originPatternsFor } from '../platforms';

interface Props {
  descriptor: PlatformDescriptor;
  settings: PlatformSettings;
  manual: ManualMetricInput[];
  estimateConfig?: EstimateConfig;
  apiKeyLast4?: string;
  hasPermission: boolean;
  onChanged: () => void;
}

export function PlatformCard({ descriptor, settings, manual, estimateConfig, apiKeyLast4, hasPermission, onChanged }: Props) {
  const t = useI18n();
  const cap = descriptor.capabilities;

  const toggleEnabled = async (enabled: boolean) => {
    if (enabled) {
      const granted = await chrome.permissions.request({ origins: originPatternsFor(descriptor.id) }).catch(() => false);
      if (granted) await sendToBackground({ type: 'REQUEST_PERMISSION', platformId: descriptor.id });
    } else {
      await sendToBackground({ type: 'DISABLE_PLATFORM', platformId: descriptor.id, removePermission: false });
    }
    onChanged();
  };

  const patch = async (p: Partial<PlatformSettings>) => {
    await setPlatformSettings(descriptor.id, p);
    onChanged();
  };

  return (
    <section className="rounded-xl border border-black/10 dark:border-white/10 p-4 mb-3">
      <header className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">{t.t(descriptor.nameKey as MessageKey)}</h3>
          <CapabilityBadges descriptor={descriptor} />
        </div>
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={settings.enabled} onChange={(e) => toggleEnabled(e.target.checked)} />
          <span>{t.t('options_enable')}</span>
        </label>
      </header>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="opacity-60">{t.t('options_permission_status')}: </span>
          <span>{hasPermission ? t.t('common_enabled') : t.t('common_disabled')}</span>
        </div>
        <div className="flex items-center gap-2">
          <label className="opacity-60">{t.t('options_display_mode')}</label>
          <select
            className="bg-transparent border border-black/10 dark:border-white/15 rounded px-1 py-0.5"
            value={settings.embedMode}
            onChange={(e) => patch({ embedMode: e.target.value as EmbedMode })}
          >
            <option value="auto">{t.t('mode_auto')}</option>
            <option value="sidebar">{t.t('mode_sidebar')}</option>
            <option value="floating">{t.t('mode_floating')}</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="opacity-60">{t.t('options_default_size')}</label>
          <select
            className="bg-transparent border border-black/10 dark:border-white/15 rounded px-1 py-0.5"
            value={settings.defaultSize}
            onChange={(e) => patch({ defaultSize: e.target.value as CardSize })}
          >
            <option value="full">{t.t('card_size_full')}</option>
            <option value="compact">{t.t('card_size_compact')}</option>
            <option value="mini">{t.t('card_size_mini')}</option>
          </select>
        </div>
        <div>
          <button
            type="button"
            className="text-xs px-2 py-1 rounded border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10"
            onClick={() => patch({ floatingPosition: undefined })}
          >
            {t.t('options_reset_position')}
          </button>
        </div>
      </div>

      {cap.estimate !== 'unavailable' && (
        <EstimateEditor descriptor={descriptor} settings={settings} config={estimateConfig} onChanged={onChanged} />
      )}

      <ManualEditor descriptor={descriptor} manual={manual} onChanged={onChanged} />

      <ApiKeySection descriptor={descriptor} apiKeyLast4={apiKeyLast4} onChanged={onChanged} />
    </section>
  );
}

function CapabilityBadges({ descriptor }: { descriptor: PlatformDescriptor }) {
  const cap = descriptor.capabilities;
  const badges: { label: string; level: string }[] = [];
  const push = (label: string, level: string) => {
    if (level !== 'unavailable') badges.push({ label, level });
  };
  push('DOM', cap.subscriptionDom);
  push('API', cap.apiBalance);
  push('Est', cap.estimate);
  const color = (l: string) =>
    l === 'supported' ? 'bg-green-600/15 text-green-700 dark:text-green-400' : l === 'experimental' ? 'bg-yellow-600/15 text-yellow-700 dark:text-yellow-400' : 'bg-black/10 dark:bg-white/10 opacity-70';
  return (
    <span className="flex gap-1">
      {badges.map((b) => (
        <span key={b.label} className={`text-[10px] px-1.5 py-0.5 rounded ${color(b.level)}`} title={b.level}>
          {b.label}
        </span>
      ))}
    </span>
  );
}

function EstimateEditor({
  descriptor,
  settings,
  config,
  onChanged,
}: {
  descriptor: PlatformDescriptor;
  settings: PlatformSettings;
  config?: EstimateConfig;
  onChanged: () => void;
}) {
  const t = useI18n();
  const [total, setTotal] = useState(config?.totalCount?.toString() ?? '');
  const save = async (enabled: boolean) => {
    await setPlatformSettings(descriptor.id, { estimateEnabled: enabled });
    if (enabled && !config) {
      await setEstimateConfig(descriptor.id, {
        period: 'day',
        weights: { message: 1, image_generation: 1, file_upload: 1, research: 1, code_task: 1 },
        ...(total ? { totalCount: Number(total) } : {}),
      });
    }
    onChanged();
  };
  const saveTotal = async () => {
    await setEstimateConfig(descriptor.id, {
      period: config?.period ?? 'day',
      weights: config?.weights ?? { message: 1, image_generation: 1, file_upload: 1, research: 1, code_task: 1 },
      ...(total ? { totalCount: Number(total) } : {}),
    });
    onChanged();
  };
  return (
    <div className="mt-3 pt-3 border-t border-black/10 dark:border-white/10 text-sm">
      <label className="inline-flex items-center gap-2">
        <input type="checkbox" checked={settings.estimateEnabled} onChange={(e) => save(e.target.checked)} />
        <span>{t.t('estimate_enable')}</span>
      </label>
      {settings.estimateEnabled && (
        <div className="mt-2 flex items-center gap-2">
          <label className="opacity-60">{t.t('estimate_total')}</label>
          <input
            type="number"
            min={0}
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            onBlur={saveTotal}
            className="w-24 bg-transparent border border-black/10 dark:border-white/15 rounded px-1 py-0.5"
          />
        </div>
      )}
    </div>
  );
}

function ManualEditor({
  descriptor,
  manual,
  onChanged,
}: {
  descriptor: PlatformDescriptor;
  manual: ManualMetricInput[];
  onChanged: () => void;
}) {
  const t = useI18n();
  const [name, setName] = useState('');
  const [total, setTotal] = useState('');
  const [remaining, setRemaining] = useState('');

  const add = async () => {
    if (!name.trim()) return;
    const entry: ManualMetricInput = {
      id: crypto.randomUUID(),
      name: name.trim(),
      scope: 'subscription',
      period: 'day',
      ...(total ? { totalCount: Number(total) } : {}),
      ...(remaining ? { remainingCount: Number(remaining) } : {}),
    };
    await setManualMetrics(descriptor.id, [...manual, entry]);
    setName('');
    setTotal('');
    setRemaining('');
    onChanged();
  };
  const remove = async (id: string) => {
    await setManualMetrics(descriptor.id, manual.filter((m) => m.id !== id));
    onChanged();
  };

  return (
    <div className="mt-3 pt-3 border-t border-black/10 dark:border-white/10 text-sm">
      <div className="opacity-60 mb-1">{t.t('options_manual_quota')}</div>
      <ul className="mb-2">
        {manual.map((m) => (
          <li key={m.id} className="flex items-center justify-between py-0.5">
            <span>
              {m.name} — {m.remainingCount ?? m.usedCount ?? '—'}
              {m.totalCount ? ` / ${m.totalCount}` : ''}
            </span>
            <button type="button" className="text-xs opacity-70 hover:opacity-100" onClick={() => remove(m.id)}>
              {t.t('manual_delete')}
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2 items-end">
        <input placeholder={t.t('manual_name')} value={name} onChange={(e) => setName(e.target.value)} className="bg-transparent border border-black/10 dark:border-white/15 rounded px-2 py-1 w-32" />
        <input placeholder={t.t('manual_total')} type="number" value={total} onChange={(e) => setTotal(e.target.value)} className="bg-transparent border border-black/10 dark:border-white/15 rounded px-2 py-1 w-20" />
        <input placeholder={t.t('manual_remaining')} type="number" value={remaining} onChange={(e) => setRemaining(e.target.value)} className="bg-transparent border border-black/10 dark:border-white/15 rounded px-2 py-1 w-20" />
        <button type="button" onClick={add} className="text-xs px-2 py-1 rounded bg-blue-600 text-white">
          {t.t('manual_add')}
        </button>
      </div>
    </div>
  );
}

function ApiKeySection({
  descriptor,
  apiKeyLast4,
  onChanged,
}: {
  descriptor: PlatformDescriptor;
  apiKeyLast4?: string;
  onChanged: () => void;
}) {
  const t = useI18n();
  const cap = descriptor.capabilities;
  const [value, setValue] = useState('');

  if (!cap.supportsConsumerApiKey) {
    return (
      <div className="mt-3 pt-3 border-t border-black/10 dark:border-white/10 text-sm opacity-70">
        {t.t('options_api_keys')}: {t.t('api_key_not_supported')}
      </div>
    );
  }

  const save = async () => {
    if (!value.trim()) return;
    await setApiKey(descriptor.id, value.trim());
    if (descriptor.apiHostPermission) {
      await chrome.permissions.request({ origins: [descriptor.apiHostPermission] }).catch(() => false);
    }
    setValue('');
    onChanged();
  };
  const remove = async () => {
    await removeApiKey(descriptor.id);
    onChanged();
  };

  return (
    <div className="mt-3 pt-3 border-t border-black/10 dark:border-white/10 text-sm">
      <div className="opacity-60 mb-1">{t.t('options_api_keys')}</div>
      {apiKeyLast4 ? (
        <div className="flex items-center gap-2">
          <span>{t.t('api_key_saved', { last4: apiKeyLast4 })}</span>
          <button type="button" onClick={remove} className="text-xs opacity-70 hover:opacity-100">
            {t.t('api_key_remove')}
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <input
            type="password"
            placeholder={t.t('api_key_placeholder')}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="flex-1 bg-transparent border border-black/10 dark:border-white/15 rounded px-2 py-1"
          />
          <button type="button" onClick={save} className="text-xs px-2 py-1 rounded bg-blue-600 text-white">
            {t.t('api_key_save')}
          </button>
        </div>
      )}
      <div className="mt-1 text-xs opacity-60">{t.t('api_key_local_only')}</div>
    </div>
  );
}
