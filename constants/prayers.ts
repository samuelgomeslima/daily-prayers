import { bilingualPrayers, type PrayerTheme } from '@/constants/bilingual-prayers';
import { TRANSLATED_PRAYERS } from '@/constants/translated-prayers';
import type { Language } from '@/utils/languages';

export type Prayer = {
  id: string;
  theme: PrayerTheme;
  title: string;
  text: string;
  latin?: string;
};

/** In the order of the screen. */
export const PRAYER_THEMES: { id: PrayerTheme; title: string }[] = [
  { id: 'daily', title: 'Orações de sempre' },
  { id: 'mary', title: 'A Nossa Senhora' },
  { id: 'joseph', title: 'A São José' },
  { id: 'angels', title: 'Aos santos anjos' },
];

function translatePrayers(language: Exclude<Language, 'pt-BR'>): Prayer[] {
  return bilingualPrayers.map(({ id, theme, latin }) => ({
    id,
    theme,
    latin,
    ...TRANSLATED_PRAYERS[id][language],
  }));
}

const PRAYERS: Record<Language, Prayer[]> = {
  'pt-BR': bilingualPrayers.map(({ id, theme, title, portuguese, latin }) => ({
    id,
    theme,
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
