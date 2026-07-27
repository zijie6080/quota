import type { CardSize } from '../../shared/types/platform';
import { useI18n } from '../../shared/i18n/react';

/**
 * Low-profile control cluster (top-right of the card). Faint by default, clear
 * on hover/focus. Keyboard-accessible with aria-labels; refresh is throttled by
 * the caller. No large popovers — tooltips only via title.
 */
export function FloatingControls({
  size,
  onSize,
  onRefresh,
  refreshing,
  collapsed,
  onToggleCollapse,
  showCollapse,
}: {
  size: CardSize;
  onSize: (size: CardSize) => void;
  onRefresh: () => void;
  refreshing: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  showCollapse: boolean;
}) {
  const t = useI18n();
  const sizes: CardSize[] = ['full', 'compact', 'mini'];
  const sizeLabel: Record<CardSize, string> = {
    full: t.t('card_size_full'),
    compact: t.t('card_size_compact'),
    mini: t.t('card_size_mini'),
  };
  return (
    <div className="aum-controls">
      <button
        type="button"
        className="aum-ctrl-btn"
        title={t.t('card_refresh')}
        aria-label={t.t('card_refresh')}
        onClick={onRefresh}
        disabled={refreshing}
      >
        <span aria-hidden="true" style={{ display: 'inline-block', animation: refreshing ? 'aum-spin 0.8s linear infinite' : 'none' }}>
          ⟳
        </span>
      </button>
      {sizes.map((s) => (
        <button
          key={s}
          type="button"
          className="aum-ctrl-btn"
          title={sizeLabel[s]}
          aria-label={sizeLabel[s]}
          aria-pressed={size === s}
          onClick={() => onSize(s)}
        >
          {s === 'full' ? '▣' : s === 'compact' ? '▤' : '▪'}
        </button>
      ))}
      {showCollapse && (
        <button
          type="button"
          className="aum-ctrl-btn"
          title={collapsed ? t.t('card_expand') : t.t('card_collapse')}
          aria-label={collapsed ? t.t('card_expand') : t.t('card_collapse')}
          onClick={onToggleCollapse}
        >
          {collapsed ? '▸' : '▾'}
        </button>
      )}
    </div>
  );
}
