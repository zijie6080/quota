import type { ConnectionStatus } from '../../shared/types/usage';
import { useI18n } from '../../shared/i18n/react';
import type { MessageKey } from '../../shared/i18n/keys';

/** Map a connection status to a plain, user-facing message (no technical detail). */
const STATUS_TO_KEY: Record<ConnectionStatus, MessageKey> = {
  connected: 'card_no_data',
  not_connected: 'err_not_enabled',
  permission_required: 'err_not_enabled',
  login_required: 'err_login_required',
  unsupported: 'err_auto_unsupported',
  temporarily_unavailable: 'err_site_changed',
  error: 'err_fetch_failed',
};

export function StatusMessage({ status }: { status: ConnectionStatus }) {
  const t = useI18n();
  return (
    <div className="aum-status-msg" role="status">
      {t.t(STATUS_TO_KEY[status])}
    </div>
  );
}
