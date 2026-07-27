import type { PlatformUsageSnapshot } from '../../shared/types/usage';
import type { PlatformId } from '../../shared/types/usage';
import { useI18n } from '../../shared/i18n/react';
import { shortStatusOf } from '../../shared/quota/summary';
import { STATUS_COLORS } from '../../shared/quota/status';
import type { MessageKey } from '../../shared/i18n/keys';

export interface OtherPlatformStatus {
  platformId: PlatformId;
  nameKey: string;
  snapshot: PlatformUsageSnapshot | null;
}

/**
 * The bottom strip showing up to three OTHER platforms' short status. Items are
 * NOT interactive (no navigation, no expand). Colour is paired with text.
 */
export function PlatformSummary({ items, isDark }: { items: OtherPlatformStatus[]; isDark: boolean }) {
  const t = useI18n();
  if (items.length === 0) return null;
  return (
    <div className="aum-others" aria-label="Other platforms">
      {items.slice(0, 3).map((item) => {
        const short = shortStatusOf(item.snapshot, item.snapshot?.connectionStatus);
        const color = isDark ? STATUS_COLORS[short.status].dark : STATUS_COLORS[short.status].light;
        const value =
          typeof short.percentage === 'number' ? `${short.percentage}%` : t.t(short.labelKey as MessageKey);
        return (
          <span className="aum-other-item" key={item.platformId}>
            <span className="aum-other-dot" style={{ background: color }} aria-hidden="true" />
            <span>{t.t(item.nameKey as MessageKey)}</span>
            <span>{value}</span>
          </span>
        );
      })}
    </div>
  );
}
