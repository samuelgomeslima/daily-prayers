// The languages of the app, and the names of days and months in each one.

export type Language = 'pt-BR' | 'en-US' | 'it-IT';

export type Translate = (text: string, values?: Record<string, string | number>) => string;

/** Portuguese is the language in which the texts are written, and of the pages built ahead. */
export const SOURCE_LANGUAGE: Language = 'pt-BR';

/** Each one with its own name, so that anyone finds theirs. */
export const LANGUAGES: { value: Language; name: string }[] = [
  { value: 'pt-BR', name: 'Português (Brasil)' },
  { value: 'en-US', name: 'English (US)' },
  { value: 'it-IT', name: 'Italiano' },
];

export const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.some((language) => language.value === value);

/** The first language of the device that the app speaks, or English. */
export function chooseLanguage(preferred: readonly string[]): Language {
  for (const tag of preferred) {
    const found = LANGUAGES.find(({ value }) => value.slice(0, 2) === tag.slice(0, 2).toLowerCase());

    if (found) {
      return found.value;
    }
  }

  return preferred.length > 0 ? 'en-US' : SOURCE_LANGUAGE;
}

/** From Sunday to Saturday. */
export const WEEKDAYS: Record<Language, string[]> = {
  'pt-BR': [
    'domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado',
  ],
  'en-US': ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  'it-IT': ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'],
};

export const SHORT_WEEKDAYS: Record<Language, string[]> = {
  'pt-BR': ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'],
  'en-US': ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  'it-IT': ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'],
};

export const WEEKDAY_LETTERS: Record<Language, string[]> = {
  'pt-BR': ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
  'en-US': ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  'it-IT': ['D', 'L', 'M', 'M', 'G', 'V', 'S'],
};

export const MONTHS: Record<Language, string[]> = {
  'pt-BR': [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ],
  'en-US': [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  'it-IT': [
    'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
    'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre',
  ],
};

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Noon, so that daylight saving changes never move the date to another day. */
function toDate(day: string): Date {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date, 12);
}

const joinDate = (date: Date, language: Language) => {
  const month = MONTHS[language][date.getMonth()];

  if (language === 'en-US') {
    return `${month} ${date.getDate()}`;
  }

  return language === 'it-IT' ? `${date.getDate()} ${month}` : `${date.getDate()} de ${month}`;
};

/** "seg., 28 de dezembro", "Mon, December 28", "lun 28 dicembre", from "2026-12-28". */
export function formatDay(day: string, language: Language): string {
  const date = toDate(day);
  const separator = language === 'it-IT' ? ' ' : ', ';
  return `${SHORT_WEEKDAYS[language][date.getDay()]}${separator}${joinDate(date, language)}`;
}

/** "Segunda-feira, 28 de dezembro" */
export function formatLongDay(day: string, language: Language): string {
  const date = toDate(day);
  const separator = language === 'it-IT' ? ' ' : ', ';
  return `${capitalize(WEEKDAYS[language][date.getDay()])}${separator}${joinDate(date, language)}`;
}

/** "dezembro de 2026" */
export function formatMonth(year: number, month: number, language: Language): string {
  return `${MONTHS[language][month]}${language === 'pt-BR' ? ' de ' : ' '}${year}`;
}

/** Only numbers: "28/12/2026", or "12/28/2026" in English. */
export function formatDate(day: string, language: Language): string {
  const [year, month, date] = day.split('-');
  return language === 'en-US' ? `${month}/${date}/${year}` : `${date}/${month}/${year}`;
}

/** "29 de dezembro de 2026" */
export function formatFullDate(day: string, language: Language): string {
  const separator = { 'pt-BR': ' de ', 'en-US': ', ', 'it-IT': ' ' }[language];
  return `${joinDate(toDate(day), language)}${separator}${day.slice(0, 4)}`;
}
