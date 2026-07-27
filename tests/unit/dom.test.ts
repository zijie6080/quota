import { describe, expect, it } from 'vitest';
import { queryFirst, parsePercentage, parseCount, parseMoney } from '../../src/platforms/base/dom';

describe('queryFirst — multi-candidate selectors', () => {
  it('returns the first matching candidate, skipping invalid selectors', () => {
    document.body.innerHTML = '<nav aria-label="x"><a href="/new">new</a></nav>';
    const el = queryFirst(document, ['div.does-not-exist', '::::invalid', 'a[href="/new"]']);
    expect(el?.textContent).toBe('new');
  });
  it('returns null when nothing matches', () => {
    document.body.innerHTML = '<div></div>';
    expect(queryFirst(document, ['span.nope'])).toBeNull();
  });
});

describe('value parsers', () => {
  it('parsePercentage clamps to 0..100 and ignores junk', () => {
    expect(parsePercentage('remaining 62%')).toBe(62);
    expect(parsePercentage('120%')).toBeNull();
    expect(parsePercentage('no percent')).toBeNull();
  });
  it('parseCount strips separators', () => {
    expect(parseCount('1,234 left')).toBe(1234);
    expect(parseCount('none')).toBeNull();
  });
  it('parseMoney keeps original currency, never converts', () => {
    expect(parseMoney('$12.40')).toEqual({ value: 12.4, currency: 'USD' });
    expect(parseMoney('¥36.40')).toEqual({ value: 36.4, currency: 'CNY' });
    expect(parseMoney('RMB 8')).toEqual({ value: 8, currency: 'CNY' });
  });
});
