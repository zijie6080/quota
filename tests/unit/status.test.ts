import { describe, expect, it } from 'vitest';
import {
  statusFromRemainingPercentage,
  statusOfMetric,
  remainingPercentageOf,
} from '../../src/shared/quota/status';
import type { UsageMetric } from '../../src/shared/types/usage';

const base: Omit<UsageMetric, 'valueKind'> = {
  id: 'x',
  platformId: 'claude',
  scope: 'subscription',
  labelKey: 'metric_generic',
  updatedAt: new Date().toISOString(),
  origin: 'official_page',
  isEstimated: false,
  isManual: false,
};

describe('statusFromRemainingPercentage — fixed thresholds', () => {
  it('above 50 is normal', () => {
    expect(statusFromRemainingPercentage(100)).toBe('normal');
    expect(statusFromRemainingPercentage(50.01)).toBe('normal');
    expect(statusFromRemainingPercentage(51)).toBe('normal');
  });

  // BOUNDARY: 50 must be warn (rule is remaining > 50 → normal).
  it('exactly 50 is warn (boundary)', () => {
    expect(statusFromRemainingPercentage(50)).toBe('warn');
  });

  it('20..50 is warn', () => {
    expect(statusFromRemainingPercentage(49.9)).toBe('warn');
    expect(statusFromRemainingPercentage(21)).toBe('warn');
  });

  // BOUNDARY: 20 must be alert (rule is 20 < r ≤ 50 → warn).
  it('exactly 20 is alert (boundary)', () => {
    expect(statusFromRemainingPercentage(20)).toBe('alert');
  });

  it('5..20 is alert', () => {
    expect(statusFromRemainingPercentage(19.9)).toBe('alert');
    expect(statusFromRemainingPercentage(6)).toBe('alert');
  });

  // BOUNDARY: 5 must be critical (rule is 5 < r ≤ 20 → alert).
  it('exactly 5 is critical (boundary)', () => {
    expect(statusFromRemainingPercentage(5)).toBe('critical');
  });

  it('0..5 is critical', () => {
    expect(statusFromRemainingPercentage(4.9)).toBe('critical');
    expect(statusFromRemainingPercentage(0.1)).toBe('critical');
  });

  it('exactly 0 is exhausted', () => {
    expect(statusFromRemainingPercentage(0)).toBe('exhausted');
  });

  it('out of range or non-finite is unknown', () => {
    expect(statusFromRemainingPercentage(-1)).toBe('unknown');
    expect(statusFromRemainingPercentage(101)).toBe('unknown');
    expect(statusFromRemainingPercentage(NaN)).toBe('unknown');
  });
});

describe('remainingPercentageOf', () => {
  it('uses explicit percentage', () => {
    expect(remainingPercentageOf({ ...base, valueKind: 'remaining_percentage', remainingPercentage: 33 })).toBe(33);
  });
  it('derives from total + remaining count', () => {
    expect(remainingPercentageOf({ ...base, valueKind: 'remaining_count', totalCount: 200, remainingCount: 50 })).toBe(25);
  });
  it('derives from total + used count', () => {
    expect(remainingPercentageOf({ ...base, valueKind: 'used_count', totalCount: 100, usedCount: 90 })).toBe(10);
  });
  it('returns undefined without enough data', () => {
    expect(remainingPercentageOf({ ...base, valueKind: 'used_count', usedCount: 5 })).toBeUndefined();
  });
});

describe('statusOfMetric', () => {
  it('falls back to availability when no percentage', () => {
    expect(statusOfMetric({ ...base, valueKind: 'availability', availability: 'exhausted' })).toBe('exhausted');
    expect(statusOfMetric({ ...base, valueKind: 'availability', availability: 'available' })).toBe('normal');
  });
  it('is unknown when nothing is known', () => {
    expect(statusOfMetric({ ...base, valueKind: 'unknown' })).toBe('unknown');
  });
});
