export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Trailing debounce. */
export function debounce<T extends (...args: never[]) => void>(fn: T, waitMs: number): T & { cancel(): void } {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const wrapped = ((...args: never[]) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), waitMs);
  }) as T & { cancel(): void };
  wrapped.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
  return wrapped;
}

/** Leading throttle: invokes immediately, then blocks for intervalMs. */
export function throttle<T extends (...args: never[]) => void>(fn: T, intervalMs: number): T & { cancel(): void } {
  let last = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const wrapped = ((...args: never[]) => {
    const now = Date.now();
    const remaining = intervalMs - (now - last);
    if (remaining <= 0) {
      last = now;
      fn(...args);
    } else if (!timer) {
      timer = setTimeout(() => {
        last = Date.now();
        timer = null;
        fn(...args);
      }, remaining);
    }
  }) as T & { cancel(): void };
  wrapped.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
  return wrapped;
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** Match a URL's origin against a host permission pattern like https://x.com/*. */
export function originMatchesPattern(origin: string, pattern: string): boolean {
  const host = pattern.replace(/^https?:\/\//, '').replace(/\/\*$/, '');
  try {
    const u = new URL(origin);
    return u.host === host;
  } catch {
    return false;
  }
}
