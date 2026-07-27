import type { UsageMetric as UsageMetricModel } from '../../shared/types/usage';
import { useI18n } from '../../shared/i18n/react';
import { formatMetric } from '../format';

/**
 * A single quota row: label + value, an accessible progress bar (when a
 * percentage is known) and a reset countdown. Status is conveyed by BOTH colour
 * and text/aria-label — never colour alone. The row is not interactive.
 */
export function UsageMetricRow({
  metric,
  isDark,
  now,
  displayName,
  compact = false,
}: {
  metric: UsageMetricModel;
  isDark: boolean;
  now: number;
  displayName?: string;
  compact?: boolean;
}) {
  const t = useI18n();
  const f = formatMetric(t, metric, isDark, now, displayName);
  return (
    <li className="aum-metric" aria-label={f.aria}>
      <div className="aum-metric-head">
        <span className="aum-metric-label">{f.label}</span>
        <span className="aum-metric-value">
          {f.tag && <span className="aum-tag">{f.tag}</span>}
          {f.valueText}
        </span>
      </div>
      {typeof f.barPercentage === 'number' && (
        <div
          className="aum-bar"
          role="progressbar"
          aria-valuenow={Math.round(f.barPercentage)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={f.statusText}
        >
          <div className="aum-bar-fill" style={{ width: `${f.barPercentage}%`, background: f.color }} />
        </div>
      )}
      {!compact && f.resetText && <div className="aum-reset">{f.resetText}</div>}
    </li>
  );
}
