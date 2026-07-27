import { describe, expect, it } from 'vitest';
import { MESSAGE_KEYS } from '../../src/shared/i18n/keys';
import { en } from '../../src/shared/i18n/en';
import { zh_CN } from '../../src/shared/i18n/zh';
import { createTranslator, resolveLocale } from '../../src/shared/i18n/i18n';

describe('i18n catalogs', () => {
  it('every key is present in both English and Simplified Chinese', () => {
    for (const key of MESSAGE_KEYS) {
      expect(en[key], `en missing ${key}`).toBeTruthy();
      expect(zh_CN[key], `zh missing ${key}`).toBeTruthy();
    }
  });
  it('has no extra keys beyond the canonical list', () => {
    expect(Object.keys(en).sort()).toEqual([...MESSAGE_KEYS].sort());
    expect(Object.keys(zh_CN).sort()).toEqual([...MESSAGE_KEYS].sort());
  });
});

describe('resolveLocale', () => {
  it('honours explicit preference', () => {
    expect(resolveLocale('en', 'zh-CN')).toBe('en');
    expect(resolveLocale('zh_CN', 'en-US')).toBe('zh_CN');
  });
  it('auto follows the UI language', () => {
    expect(resolveLocale('auto', 'zh-CN')).toBe('zh_CN');
    expect(resolveLocale('auto', 'en-US')).toBe('en');
  });
});

describe('Translator', () => {
  it('substitutes params', () => {
    const t = createTranslator('en');
    expect(t.t('reset_in_hm', { h: '2', m: '18' })).toBe('resets in 2h 18m');
  });
  it('formats money in original currency without conversion', () => {
    const t = createTranslator('en');
    expect(t.money(12.4, 'USD')).toContain('12.40');
    expect(t.money(36.4, 'CNY')).toMatch(/CN|¥|36.40/);
  });
  it('percent rounds and appends %', () => {
    expect(createTranslator('en').percent(61.7)).toBe('62%');
  });
});
