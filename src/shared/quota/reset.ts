/**
 * Reset countdown helpers. All timestamps are ISO-8601. Handles invalid /
 * already-elapsed reset times gracefully (returns null rather than throwing),
 * and is DST-safe because it works purely in absolute epoch milliseconds.
 */

export interface Countdown {
  totalMs: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** True when the reset time is in the past or invalid. */
  elapsed: boolean;
}

export function computeCountdown(resetAtIso: string | undefined, now: number = Date.now()): Countdown | null {
  if (!resetAtIso) return null;
  const target = Date.parse(resetAtIso);
  if (Number.isNaN(target)) return null;
  const diff = target - now;
  if (diff <= 0) {
    return { totalMs: 0, hours: 0, minutes: 0, seconds: 0, elapsed: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { totalMs: diff, hours, minutes, seconds, elapsed: false };
}

/**
 * Format a countdown into an i18n-parameterised key + params. The caller
 * resolves the actual localised string. Returns null when there is nothing to
 * show (elapsed or invalid).
 */
export function formatCountdownParts(cd: Countdown | null): { key: string; params: Record<string, string> } | null {
  if (!cd || cd.elapsed) return null;
  if (cd.hours >= 1) {
    return { key: 'reset_in_hm', params: { h: String(cd.hours), m: String(cd.minutes) } };
  }
  if (cd.minutes >= 1) {
    return { key: 'reset_in_m', params: { m: String(cd.minutes) } };
  }
  return { key: 'reset_in_s', params: { s: String(cd.seconds) } };
}

/** Whether an estimation period has ended and its counters must be cleared. */
export function isPeriodElapsed(nextResetAtIso: string | undefined, now: number = Date.now()): boolean {
  if (!nextResetAtIso) return false;
  const target = Date.parse(nextResetAtIso);
  if (Number.isNaN(target)) return false;
  return now >= target;
}
