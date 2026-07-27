import type { PlatformId, UsageMetric } from '../../shared/types/usage';
import { parseCount, parseMoney, parsePercentage, queryAll, textOf } from './dom';

export interface LabelRule {
  /** Metric id (must match the platform's preset order). */
  id: string;
  /** i18n key for the label. */
  labelKey: string;
  /** Case-insensitive text fragments that identify this metric's label. */
  match: string[];
}

/**
 * Generic, semantics-first extraction of "label → value" quota rows from a
 * container. It looks for elements whose visible text matches a known label,
 * then reads a percentage / count / money value from the same element or its
 * nearest siblings. It NEVER reads chat content — only short label+value text.
 *
 * This is intentionally structure-agnostic so it survives cosmetic DOM changes.
 * Exact per-site tuning is tracked in docs/manual-testing/.
 */
export function extractByLabels(
  platformId: PlatformId,
  root: ParentNode,
  rules: LabelRule[],
  now: number = Date.now(),
): UsageMetric[] {
  const metrics: UsageMetric[] = [];
  const candidates = Array.from(
    new Set(queryAll<HTMLElement>(root, ['[data-testid]', 'li', 'div', 'span', 'p', 'button'])),
  );

  for (const rule of rules) {
    // Prefer the MOST SPECIFIC match: the matching element with the shortest
    // text. This avoids a broad container (whose combined text spans several
    // rows) hijacking a rule and returning the wrong row's value.
    let best: { el: HTMLElement; text: string } | null = null;
    for (const el of candidates) {
      const text = textOf(el);
      if (text.length === 0 || text.length > 120) continue; // skip long/chat-like text
      const lower = text.toLowerCase();
      if (!rule.match.some((frag) => lower.includes(frag.toLowerCase()))) continue;
      if (!best || text.length < best.text.length) best = { el, text };
    }
    if (!best) continue;
    const valueText = pickValueText(best.el, best.text);
    const metric = valueTextToMetric(platformId, rule, valueText, now);
    if (metric) metrics.push(metric);
  }
  return metrics;
}

/** Prefer a value found in the element text; else look at siblings. */
function pickValueText(el: HTMLElement, ownText: string): string {
  if (/[\d%$¥€£]/.test(ownText)) return ownText;
  const sib = el.nextElementSibling;
  const sibText = textOf(sib);
  if (sibText && sibText.length <= 40 && /[\d%$¥€£]/.test(sibText)) return sibText;
  const parentText = textOf(el.parentElement);
  if (parentText.length <= 120) return parentText;
  return ownText;
}

function valueTextToMetric(
  platformId: PlatformId,
  rule: LabelRule,
  text: string,
  now: number,
): UsageMetric | null {
  const updatedAt = new Date(now).toISOString();
  const base = {
    id: rule.id,
    platformId,
    scope: 'subscription' as const,
    labelKey: rule.labelKey,
    updatedAt,
    origin: 'official_page' as const,
    isEstimated: false,
    isManual: false,
  };

  const pct = parsePercentage(text);
  if (pct !== null) return { ...base, valueKind: 'remaining_percentage', remainingPercentage: pct };

  const money = parseMoney(text);
  if (money) {
    return { ...base, valueKind: 'remaining_money', monetaryValue: money.value, currency: money.currency };
  }

  const count = parseCount(text);
  if (count !== null) {
    // Heuristic: "used"/"已用" → used_count, else remaining_count.
    const isUsed = /used|已使用|已用/i.test(text);
    return isUsed
      ? { ...base, valueKind: 'used_count', usedCount: count }
      : { ...base, valueKind: 'remaining_count', remainingCount: count };
  }
  return null;
}
