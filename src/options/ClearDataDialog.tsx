import { useState } from 'react';
import { useI18n } from '../shared/i18n/react';
import { clearAllState } from '../shared/storage/store';
import { clearAllSecrets } from '../shared/storage/secrets';
import { ALL_PLATFORM_IDS } from '../shared/types/usage';
import { originPatternsFor } from '../platforms';

/** Two-step confirmation for wiping all local data, with an explicit choice
 * about whether to also remove granted site permissions. */
export function ClearDataDialog({ onDone }: { onDone: () => void }) {
  const t = useI18n();
  const [open, setOpen] = useState(false);
  const [removePerms, setRemovePerms] = useState(false);

  const doClear = async () => {
    await clearAllState();
    await clearAllSecrets();
    if (removePerms) {
      const origins = ALL_PLATFORM_IDS.flatMap((id) => originPatternsFor(id));
      await chrome.permissions.remove({ origins }).catch(() => false);
    }
    setOpen(false);
    onDone();
  };

  return (
    <div>
      <button
        type="button"
        className="text-sm px-3 py-1.5 rounded border border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10"
        onClick={() => setOpen(true)}
      >
        {t.t('options_clear_data')}
      </button>
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white dark:bg-neutral-900 rounded-xl p-5 max-w-md w-full">
            <h3 className="font-semibold mb-2">{t.t('clear_confirm_title')}</h3>
            <p className="text-sm opacity-80 mb-3">{t.t('clear_confirm_body')}</p>
            <label className="flex items-center gap-2 text-sm mb-4">
              <input type="checkbox" checked={removePerms} onChange={(e) => setRemovePerms(e.target.checked)} />
              <span>{removePerms ? t.t('clear_confirm_remove_perms') : t.t('clear_confirm_keep_perms')}</span>
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" className="px-3 py-1.5 rounded border border-black/10 dark:border-white/15" onClick={() => setOpen(false)}>
                {t.t('common_cancel')}
              </button>
              <button type="button" className="px-3 py-1.5 rounded bg-red-600 text-white" onClick={doClear}>
                {t.t('common_confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
