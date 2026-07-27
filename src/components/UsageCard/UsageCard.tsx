import type { CardSize } from '../../shared/types/platform';
import type { ConnectionStatus, UsageMetric } from '../../shared/types/usage';
import { useI18n } from '../../shared/i18n/react';
import { UsageMetricRow } from '../UsageMetric/UsageMetric';
import { StatusMessage } from '../StatusMessage/StatusMessage';
import { PlatformSummary, type OtherPlatformStatus } from '../PlatformSummary/PlatformSummary';
import { FloatingControls } from '../FloatingControls/FloatingControls';

export interface UsageCardProps {
  subscriptionMetrics: UsageMetric[];
  apiMetrics: UsageMetric[];
  connectionStatus: ConnectionStatus;
  autoManualConflict?: boolean;
  onUseAuto?: () => void;
  onUseManual?: () => void;
  /** Display labels for manual metrics keyed by metric id. */
  manualNames?: Record<string, string>;
  others: OtherPlatformStatus[];
  isDark: boolean;
  now: number;
  size: CardSize;
  onSize: (s: CardSize) => void;
  onRefresh: () => void;
  refreshing: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  showCollapse?: boolean;
  /** When set, render the "enable on this site" prompt instead of quota. */
  enablePrompt?: { onEnable: () => void; busy: boolean };
}

export function UsageCard(props: UsageCardProps) {
  const t = useI18n();
  const {
    subscriptionMetrics,
    apiMetrics,
    connectionStatus,
    isDark,
    now,
    size,
    manualNames,
    enablePrompt,
  } = props;

  if (enablePrompt) {
    return (
      <div className="aum-card">
        <div className="aum-enable">
          <span>{t.t('enable_on_site')}</span>
          <button type="button" className="aum-enable-btn" onClick={enablePrompt.onEnable} disabled={enablePrompt.busy}>
            {t.t('enable_button')}
          </button>
        </div>
        <Badge />
      </div>
    );
  }

  const allMetrics = [...subscriptionMetrics, ...apiMetrics];
  const primary = allMetrics[0];

  const controls = (
    <FloatingControls
      size={size}
      onSize={props.onSize}
      onRefresh={props.onRefresh}
      refreshing={props.refreshing}
      collapsed={props.collapsed}
      onToggleCollapse={props.onToggleCollapse}
      showCollapse={props.showCollapse ?? false}
    />
  );

  // MINI: one bar + short status.
  if (size === 'mini') {
    return (
      <div className="aum-card">
        {controls}
        <div className="aum-mini">
          {primary ? (
            <ul className="aum-metrics" style={{ flex: 1 }}>
              <UsageMetricRow metric={primary} isDark={isDark} now={now} compact displayName={nameFor(primary, manualNames)} />
            </ul>
          ) : (
            <StatusMessage status={connectionStatus} />
          )}
        </div>
      </div>
    );
  }

  const visibleSubs = size === 'compact' ? subscriptionMetrics.slice(0, 2) : subscriptionMetrics;
  const visibleApi = size === 'compact' ? [] : apiMetrics;
  const hasAny = visibleSubs.length + visibleApi.length > 0;

  return (
    <div className="aum-card">
      {controls}
      {props.autoManualConflict && size === 'full' && (
        <div className="aum-conflict" role="status">
          <span>{t.t('card_conflict_hint')}</span>
          <button type="button" onClick={props.onUseAuto}>
            {t.t('card_use_auto')}
          </button>
          <button type="button" onClick={props.onUseManual}>
            {t.t('card_use_manual')}
          </button>
        </div>
      )}
      {hasAny ? (
        <ul className="aum-metrics">
          {visibleSubs.map((m) => (
            <UsageMetricRow key={m.id} metric={m} isDark={isDark} now={now} displayName={nameFor(m, manualNames)} />
          ))}
          {visibleApi.map((m) => (
            <UsageMetricRow key={m.id} metric={m} isDark={isDark} now={now} displayName={nameFor(m, manualNames)} />
          ))}
        </ul>
      ) : (
        <StatusMessage status={connectionStatus} />
      )}
      {size === 'full' && <PlatformSummary items={props.others} isDark={isDark} />}
      <Badge />
    </div>
  );
}

function nameFor(metric: UsageMetric, manualNames?: Record<string, string>): string | undefined {
  if (metric.isManual && manualNames && manualNames[metric.id]) return manualNames[metric.id];
  return undefined;
}

function Badge() {
  const t = useI18n();
  return <div className="aum-badge">{t.t('card_badge')}</div>;
}
