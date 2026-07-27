import { en } from './en';
import { zh_CN } from './zh';
import type { MessageKey } from './keys';

export type LocaleId = 'en' | 'zh_CN';
export type LanguagePref = 'auto' | LocaleId;

const CATALOGS: Record<LocaleId, Record<MessageKey, string>> = { en, zh_CN };

/** Resolve the effective locale from a preference and the environment. */
export function resolveLocale(pref: LanguagePref, uiLanguage?: string): LocaleId {
  if (pref === 'en' || pref === 'zh_CN') return pref;
  const lang = (uiLanguage ?? detectUiLanguage()).toLowerCase();
  return lang.startsWith('zh') ? 'zh_CN' : 'en';
}

function detectUiLanguage(): string {
  try {
    if (typeof chrome !== 'undefined' && chrome.i18n?.getUILanguage) return chrome.i18n.getUILanguage();
  } catch {
    /* not in extension context */
  }
  if (typeof navigator !== 'undefined') return navigator.language || 'en';
  return 'en';
}

/**
 * Translator bound to a locale. Substitutes `{name}` placeholders. Unknown keys
 * fall back to English, then to the key itself — never throws.
 */
export class Translator {
  constructor(public readonly locale: LocaleId) {}

  t(key: MessageKey, params?: Record<string, string | number>): string {
    const template = CATALOGS[this.locale][key] ?? en[key] ?? key;
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (_, name: string) =>
      name in params ? String(params[name]) : `{${name}}`,
    );
  }

  /** Localised number. */
  number(value: number, options?: Intl.NumberFormatOptions): string {
    return new Intl.NumberFormat(this.locale.replace('_', '-'), options).format(value);
  }

  /** Localised percentage (value is 0–100). */
  percent(value: number): string {
    return new Intl.NumberFormat(this.locale.replace('_', '-'), {
      maximumFractionDigits: 0,
    }).format(Math.round(value)) + '%';
  }

  /**
   * Localised money in the platform's ORIGINAL currency — never converted.
   * Falls back to a plain number + code if the currency is unknown to Intl.
   */
  money(value: number, currency?: string): string {
    if (!currency) return this.number(value);
    try {
      return new Intl.NumberFormat(this.locale.replace('_', '-'), {
        style: 'currency',
        currency,
      }).format(value);
    } catch {
      return `${this.number(value)} ${currency}`;
    }
  }
}

export function createTranslator(pref: LanguagePref, uiLanguage?: string): Translator {
  return new Translator(resolveLocale(pref, uiLanguage));
}
