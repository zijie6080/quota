import { describe, expect, it } from 'vitest';
import { shortStatusOf } from '../../src/shared/quota/summary';
import { orderByPreset } from '../../src/shared/quota/ordering';
import type { PlatformUsageSnapshot, UsageMetric } from '../../src/shared/types/usage';

const now = new Date().toISOString();
const m = (id: string, over: Partial<UsageMetric> = {}): UsageMetric => ({
  id,
  platformId: 'chatgpt',
  scope: 'subscription',
  labelKey: 'metric_generic',
  valueKind: 'remaining_percentage',
  remainingPercentage: 72,
  updatedAt: now,
  origin: 'official_page',
  isEstimated: false,
  isManual: false,
  ...over,
});

describe('shortStatusOf', () => {
  it('returns a percentage when the primary metric has one', () => {
    const snap: PlatformUsageSnapshot = { platformId: 'chatgpt', subscriptionMetrics: [m('messages')], apiMetrics: [], connectionStatus: 'connected' };
    expect(shortStatusOf(snap, 'connected').percentage).toBe(72);
  });
  it('returns a word status when only availability is known', () => {
    const snap: PlatformUsageSnapshot = {
      platformId: 'chatgpt',
      subscriptionMetrics: [m('x', { valueKind: 'availability', availability: 'exhausted', remainingPercentage: undefined })],
      apiMetrics: [],
      connectionStatus: 'connected',
    };
    const s = shortStatusOf(snap, 'connected');
    expect(s.percentage).toBeUndefined();
    expect(s.labelKey).toBe('short_exhausted');
  });
  it('maps disconnected states to a not-connected label', () => {
    expect(shortStatusOf(null, 'not_connected').labelKey).toBe('short_not_connected');
    expect(shortStatusOf(null, undefined).labelKey).toBe('short_not_connected');
  });
});

describe('orderByPreset', () => {
  it('sorts by preset and appends unknown ids last', () => {
    const metrics = [m('c'), m('a'), m('unknown'), m('b')];
    const ordered = orderByPreset(metrics, ['a', 'b', 'c']);
    expect(ordered.map((x) => x.id)).toEqual(['a', 'b', 'c', 'unknown']);
  });
});
