import { TRANSLATIONS } from '@/constants/translations';
import type { Language, Translate } from '@/utils/languages';

/**
 * Puts a text of the app, written in Portuguese, in another language. What has no translation,
 * such as the name of a church, comes back as it is. Values go in the place of {name}.
 */
export function translate(
  language: Language,
  text: string,
  values: Record<string, string | number> = {},
): string {
  const known = Object.hasOwn(TRANSLATIONS, text) ? TRANSLATIONS[text] : null;
  const translated = !known || language === 'pt-BR' ? text : known[language === 'en-US' ? 0 : 1];
  return translated.replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match));
}

export const translatorFor =
  (language: Language): Translate =>
  (text, values) =>
    translate(language, text, values);
