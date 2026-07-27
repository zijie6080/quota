import type { Translator } from '../shared/i18n/i18n';
import type { MessageKey } from '../shared/i18n/keys';
import type { UsageMetric } from '../shared/types/usage';
import { computeCountdown, formatCountdownParts } from '../shared/quota/reset';
import { STATUS_COLORS, remainingPercentageOf, statusLabelKey, statusOfMetric, type StatusLevel } from '../shared/quota/status';

export interface FormattedMetric {
  label: string;
  valueText: string;
  /** Small leading tag such as "est." / "manual". */
  tag?: string;
  barPercentage?: number;
  status: StatusLevel;
  color: string;
  statusText: string;
  resetText?: string;
  /** aria-label combining label, value and status (colour is never the only cue). */
  aria: string;
}

export function formatMetric(
  t: Translator,
  metric: UsageMetric,
  isDark: boolean,
  now: number,
  displayName?: string,
): FormattedMetric {
  const status = statusOfMetric(metric);
  const color = isDark ? STATUS_COLORS[status].dark : STATUS_COLORS[status].light;
  const label = displayName ?? t.t(metric.labelKey as never);
  const pct = remainingPercentageOf(metric);
  const approx = metric.isEstimated ? t.t('prefix_approx') + ' ' : '';

  let valueText = '—';
  switch (metric.valueKind) {
    case 'remaining_percentage':
      if (typeof pct === 'number') valueText = `${approx}${t.percent(pct)}`;
      break;
    case 'remaining_count':
      if (typeof metric.remainingCount === 'number')
        valueText = `${approx}${t.t('remaining_count')} ${t.number(metric.remainingCount)}`;
      break;
    case 'used_count':
      if (typeof metric.usedCount === 'number')
        valueText = `${approx}${t.t('used_this_period')} ${t.number(metric.usedCount)}`;
      break;
    case 'remaining_money':
      if (typeof metric.monetaryValue === 'number') valueText = `${approx}${t.money(metric.monetaryValue, metric.currency)}`;
      break;
    case 'availability': {
      const availKey =
        metric.availability === 'exhausted'
          ? 'status_exhausted'
          : metric.availability === 'near_limit'
            ? 'status_near_limit'
            : 'status_available';
      valueText = t.t(availKey);
      break;
    }
    default:
      valueText = t.t('status_unavailable');
  }

  const statusText = t.t(statusLabelKey(status) as MessageKey);
  const parts = formatCountdownParts(computeCountdown(metric.resetAt, now));
  const resetText = parts ? t.t(parts.key as MessageKey, parts.params) : undefined;
  const tag = metric.isManual ? t.t('label_manual') : metric.isEstimated ? t.t('label_estimated') : undefined;

  return {
    label,
    valueText,
    ...(tag ? { tag } : {}),
    ...(typeof pct === 'number' ? { barPercentage: pct } : {}),
    status,
    color,
    statusText,
    ...(resetText ? { resetText } : {}),
    aria: `${label}: ${valueText}, ${statusText}${resetText ? ', ' + resetText : ''}`,
  };
}
