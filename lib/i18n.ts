import translationsData from "../data/translations.json";
import { DEFAULT_LANGUAGE } from "./constants";
import type { Language, TranslationsMap } from "./types";

const translations = translationsData as TranslationsMap;

export function translate(
  key: string,
  language: Language = DEFAULT_LANGUAGE
): string {
  const dict = translations[language] ?? translations[DEFAULT_LANGUAGE];
  return dict[key] ?? translations[DEFAULT_LANGUAGE][key] ?? key;
}

export function createTranslator(language: Language = DEFAULT_LANGUAGE) {
  return (key: string): string => translate(key, language);
}
