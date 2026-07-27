import { describe, expect, it } from 'vitest';
import { applyEvent, createCounters, estimateToMetric, refreshCountersForPeriod } from '../../src/shared/quota/estimate';
import type { EstimateConfig } from '../../src/shared/types/settings';

const NOW = Date.parse('2026-07-27T12:00:00Z');

const config: EstimateConfig = {
  totalCount: 100,
  period: 'day',
  nextResetAt: '2026-07-28T00:00:00Z',
  weights: { message: 1, image_generation: 5, file_upload: 2, research: 10, code_task: 3 },
};

describe('estimator', () => {
  it('increments count and weighted consumption per event kind', () => {
    let c = createCounters(config, NOW);
    c = applyEvent(config, c, 'message', NOW);
    c = applyEvent(config, c, 'image_generation', NOW);
    expect(c.counts.message).toBe(1);
    expect(c.counts.image_generation).toBe(1);
    expect(c.consumed).toBe(6); // 1 + 5
  });

  it('never inspects event content — only kind matters', () => {
    let c = createCounters(config, NOW);
    c = applyEvent(config, c, 'research', NOW);
    expect(c.consumed).toBe(10);
  });

  it('clears counters when the period elapsed (no carry-over)', () => {
    const c = createCounters({ ...config, nextResetAt: '2026-07-27T11:00:00Z' }, NOW);
    c.counts.message = 42;
    c.consumed = 42;
    const after = applyEvent({ ...config, nextResetAt: '2026-07-27T11:00:00Z' }, c, 'message', NOW);
    // period already elapsed → reset then apply one event
    expect(after.counts.message).toBe(1);
    expect(after.consumed).toBe(1);
  });

  it('refreshCountersForPeriod wipes an elapsed period', () => {
    const c = createCounters({ ...config, nextResetAt: '2026-07-27T11:00:00Z' }, NOW - 100000);
    c.consumed = 50;
    const refreshed = refreshCountersForPeriod({ ...config, nextResetAt: '2026-07-27T11:00:00Z' }, c, NOW);
    expect(refreshed?.consumed).toBe(0);
  });

  it('builds an estimated metric flagged isEstimated with remaining derived from total', () => {
    let c = createCounters(config, NOW);
    c = applyEvent(config, c, 'image_generation', NOW); // consumed 5
    const metric = estimateToMetric('claude', config, c, NOW);
    expect(metric.isEstimated).toBe(true);
    expect(metric.origin).toBe('local_estimate');
    expect(metric.totalCount).toBe(100);
    expect(metric.remainingCount).toBe(95);
  });
});
