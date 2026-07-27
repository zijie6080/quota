import { describe, expect, it } from 'vitest';
import { buildDisplaySnapshot } from '../../src/shared/quota/merge';
import { CLAUDE_DESCRIPTOR } from '../../src/platforms/claude';
import type { PlatformUsageSnapshot, UsageMetric } from '../../src/shared/types/usage';

const now = new Date().toISOString();
const metric = (id: string, over: Partial<UsageMetric> = {}): UsageMetric => ({
  id,
  platformId: 'claude',
  scope: 'subscription',
  labelKey: 'claude_session',
  valueKind: 'remaining_percentage',
  remainingPercentage: 60,
  updatedAt: now,
  origin: 'official_page',
  isEstimated: false,
  isManual: false,
  ...over,
});

const autoConnected: PlatformUsageSnapshot = {
  platformId: 'claude',
  subscriptionMetrics: [metric('session')],
  apiMetrics: [],
  connectionStatus: 'connected',
  updatedAt: now,
};

describe('buildDisplaySnapshot — source isolation', () => {
  it('uses auto data when connected and not preferring manual', () => {
    const d = buildDisplaySnapshot({
      descriptor: CLAUDE_DESCRIPTOR,
      auto: autoConnected,
      manual: [metric('manual:1', { origin: 'manual', isManual: true })],
      preferManual: false,
    });
    expect(d.activeSource).toBe('auto');
    expect(d.autoManualConflict).toBe(true);
    expect(d.subscriptionMetrics.some((m) => m.origin === 'official_page')).toBe(true);
  });

  it('keeps manual identity and prefers it when preferManual is set', () => {
    const d = buildDisplaySnapshot({
      descriptor: CLAUDE_DESCRIPTOR,
      auto: autoConnected,
      manual: [metric('manual:1', { origin: 'manual', isManual: true })],
      preferManual: true,
    });
    expect(d.activeSource).toBe('manual');
    expect(d.subscriptionMetrics.every((m) => m.isManual)).toBe(true);
  });

  it('a failed auto read (null) drops stale auto data but keeps manual', () => {
    const d = buildDisplaySnapshot({
      descriptor: CLAUDE_DESCRIPTOR,
      auto: null,
      manual: [metric('manual:1', { origin: 'manual', isManual: true })],
      preferManual: false,
    });
    expect(d.activeSource).toBe('manual');
    expect(d.subscriptionMetrics.every((m) => m.isManual)).toBe(true);
  });

  it('shows nothing (source none) when there is no data at all', () => {
    const d = buildDisplaySnapshot({ descriptor: CLAUDE_DESCRIPTOR, auto: null, manual: [], preferManual: false });
    expect(d.activeSource).toBe('none');
    expect(d.subscriptionMetrics).toHaveLength(0);
  });

  it('never merges estimate into auto — estimate stays a distinct row', () => {
    const est = metric('estimate', { origin: 'local_estimate', isEstimated: true, valueKind: 'used_count', usedCount: 5, remainingPercentage: undefined });
    const d = buildDisplaySnapshot({
      descriptor: CLAUDE_DESCRIPTOR,
      auto: autoConnected,
      manual: [],
      estimate: est,
      preferManual: false,
    });
    const estRow = d.subscriptionMetrics.find((m) => m.id === 'estimate');
    expect(estRow?.isEstimated).toBe(true);
    expect(d.subscriptionMetrics.find((m) => m.id === 'session')?.isEstimated).toBe(false);
  });
});

describe('preset ordering', () => {
  it('orders by the platform preset, not by remaining ratio', () => {
    const d = buildDisplaySnapshot({
      descriptor: CLAUDE_DESCRIPTOR,
      auto: {
        ...autoConnected,
        subscriptionMetrics: [
          metric('credits', { remainingPercentage: 90 }),
          metric('session', { remainingPercentage: 10 }),
          metric('weekly_all', { remainingPercentage: 50 }),
        ],
      },
      manual: [],
      preferManual: false,
    });
    expect(d.subscriptionMetrics.map((m) => m.id)).toEqual(['session', 'weekly_all', 'credits']);
  });
});
