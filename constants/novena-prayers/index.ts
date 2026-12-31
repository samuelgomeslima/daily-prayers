import type { Language } from '@/utils/languages';

import { novenasInEnglish } from './en-us';
import { novenasInItalian } from './it-it';
import { novenasInPortuguese } from './pt-br';
import type { NovenaText } from './types';

export type { NovenaPart, NovenaText } from './types';

const NOVENA_PRAYERS: Record<Language, Record<string, NovenaText>> = {
  'pt-BR': novenasInPortuguese,
  'en-US': novenasInEnglish,
  'it-IT': novenasInItalian,
};

/** The words of a novena of constants/novenas.ts, by its id. */
export const novenaPrayers = (id: string, language: Language): NovenaText =>
  NOVENA_PRAYERS[language][id];
