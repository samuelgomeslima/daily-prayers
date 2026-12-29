import { bilingualPrayers } from '@/constants/bilingual-prayers';
import { TRANSLATED_PRAYERS } from '@/constants/translated-prayers';
import type { Language } from '@/utils/languages';

export type Prayer = { id: string; title: string; text: string; latin: string };

function translatePrayers(language: Exclude<Language, 'pt-BR'>): Prayer[] {
  return bilingualPrayers.map(({ id, latin }) => ({
    id,
    latin,
    ...TRANSLATED_PRAYERS[id][language],
  }));
}

const PRAYERS: Record<Language, Prayer[]> = {
  'pt-BR': bilingualPrayers.map(({ id, title, portuguese, latin }) => ({
    id,
    title,
    text: portuguese,
    latin,
  })),
  'en-US': translatePrayers('en-US'),
  'it-IT': translatePrayers('it-IT'),
};

export const prayersIn = (language: Language): Prayer[] => PRAYERS[language];

export const findPrayer = (id: string, language: Language): Prayer | undefined =>
  PRAYERS[language].find((prayer) => prayer.id === id);
