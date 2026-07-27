import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Translator, createTranslator, type LanguagePref } from './i18n';

const I18nContext = createContext<Translator>(new Translator('en'));

export function I18nProvider({
  language,
  uiLanguage,
  children,
}: {
  language: LanguagePref;
  uiLanguage?: string;
  children: ReactNode;
}) {
  const translator = useMemo(() => createTranslator(language, uiLanguage), [language, uiLanguage]);
  return <I18nContext.Provider value={translator}>{children}</I18nContext.Provider>;
}

export function useI18n(): Translator {
  return useContext(I18nContext);
}
