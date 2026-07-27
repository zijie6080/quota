import { describe, expect, it } from 'vitest';
import { computeCountdown, formatCountdownParts, isPeriodElapsed } from '../../src/shared/quota/reset';

const NOW = Date.parse('2026-07-27T12:00:00Z');

describe('computeCountdown', () => {
  it('returns null for undefined/invalid input', () => {
    expect(computeCountdown(undefined, NOW)).toBeNull();
    expect(computeCountdown('not-a-date', NOW)).toBeNull();
  });
  it('marks past times as elapsed', () => {
    const cd = computeCountdown('2026-07-27T11:00:00Z', NOW);
    expect(cd?.elapsed).toBe(true);
    expect(cd?.totalMs).toBe(0);
  });
  it('breaks down h/m/s correctly', () => {
    const cd = computeCountdown('2026-07-27T14:18:30Z', NOW);
    expect(cd).toMatchObject({ hours: 2, minutes: 18, seconds: 30, elapsed: false });
  });
  it('is DST/tz-safe (works in epoch ms)', () => {
    const cd = computeCountdown('2026-07-27T12:00:05Z', NOW);
    expect(cd?.hours).toBe(0);
    expect(cd?.minutes).toBe(0);
    expect(cd?.seconds).toBe(5);
  });
});

describe('formatCountdownParts', () => {
  it('uses h+m format above an hour', () => {
    expect(formatCountdownParts(computeCountdown('2026-07-27T14:18:00Z', NOW))).toEqual({
      key: 'reset_in_hm',
      params: { h: '2', m: '18' },
    });
  });
  it('uses minutes below an hour', () => {
    expect(formatCountdownParts(computeCountdown('2026-07-27T12:18:00Z', NOW))).toEqual({
      key: 'reset_in_m',
      params: { m: '18' },
    });
  });
  it('uses seconds below a minute', () => {
    expect(formatCountdownParts(computeCountdown('2026-07-27T12:00:20Z', NOW))).toEqual({
      key: 'reset_in_s',
      params: { s: '20' },
    });
  });
  it('returns null when elapsed', () => {
    expect(formatCountdownParts(computeCountdown('2026-07-27T11:00:00Z', NOW))).toBeNull();
  });
});

describe('isPeriodElapsed', () => {
  it('true when reset time has passed', () => {
    expect(isPeriodElapsed('2026-07-27T11:59:59Z', NOW)).toBe(true);
  });
  it('false when reset time is in the future', () => {
    expect(isPeriodElapsed('2026-07-27T12:00:01Z', NOW)).toBe(false);
  });
  it('false for missing/invalid', () => {
    expect(isPeriodElapsed(undefined, NOW)).toBe(false);
    expect(isPeriodElapsed('bad', NOW)).toBe(false);
  });
});
