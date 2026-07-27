/**
 * Safe DOM utilities for adapters. Everything here fails soft: a missing element
 * or a parse miss returns null/undefined rather than throwing into the host page.
 * Selectors are always multi-candidate and validated by semantics before use.
 */

export function queryFirst<T extends Element = HTMLElement>(
  root: ParentNode,
  selectors: string[],
): T | null {
  for (const sel of selectors) {
    try {
      const el = root.querySelector<T>(sel);
      if (el) return el;
    } catch {
      /* invalid selector — skip */
    }
  }
  return null;
}

export function queryAll<T extends Element = HTMLElement>(root: ParentNode, selectors: string[]): T[] {
  const out: T[] = [];
  for (const sel of selectors) {
    try {
      root.querySelectorAll<T>(sel).forEach((el) => out.push(el));
    } catch {
      /* skip */
    }
  }
  return out;
}

export function textOf(el: Element | null | undefined): string {
  return (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** Extract the first percentage (0–100) from a string, else null. */
export function parsePercentage(text: string): number | null {
  const m = text.match(/(\d{1,3}(?:\.\d+)?)\s*%/);
  if (!m || m[1] === undefined) return null;
  const value = Number(m[1]);
  if (!Number.isFinite(value) || value < 0 || value > 100) return null;
  return value;
}

/** Extract the first integer count from a string, else null. */
export function parseCount(text: string): number | null {
  const m = text.match(/(\d[\d,]*)/);
  if (!m || m[1] === undefined) return null;
  const value = Number(m[1].replace(/,/g, ''));
  return Number.isFinite(value) ? value : null;
}

/**
 * Parse a money value + currency from text like "$12.40", "¥36.40", "US$5".
 * Returns the ORIGINAL currency; never converts.
 */
export function parseMoney(text: string): { value: number; currency: string } | null {
  const map: Record<string, string> = { $: 'USD', '¥': 'CNY', '€': 'EUR', '£': 'GBP' };
  const m = text.match(/([$¥€£])\s?(\d[\d,]*(?:\.\d+)?)/);
  if (m && m[1] && m[2]) {
    return { value: Number(m[2].replace(/,/g, '')), currency: map[m[1]] ?? 'USD' };
  }
  const code = text.match(/\b(USD|CNY|RMB|EUR|GBP)\b\s?(\d[\d,]*(?:\.\d+)?)/i);
  if (code && code[1] && code[2]) {
    const cur = code[1].toUpperCase() === 'RMB' ? 'CNY' : code[1].toUpperCase();
    return { value: Number(code[2].replace(/,/g, '')), currency: cur };
  }
  return null;
}

/** Whether the page currently presents a dark theme. */
export function detectDarkTheme(): boolean {
  const root = document.documentElement;
  const cls = `${root.className} ${document.body?.className ?? ''}`.toLowerCase();
  if (/\bdark\b/.test(cls) || root.getAttribute('data-theme') === 'dark' || root.dataset.mode === 'dark') {
    return true;
  }
  if (root.style.colorScheme?.includes('dark')) return true;
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Debounced MutationObserver on a subtree that avoids full-DOM rescans. */
export function observeSubtree(target: Node, onChange: () => void, debounceMs = 400): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const observer = new MutationObserver(() => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(onChange, debounceMs);
  });
  observer.observe(target, { childList: true, subtree: true });
  return () => {
    if (timer) clearTimeout(timer);
    observer.disconnect();
  };
}
