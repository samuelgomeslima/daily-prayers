import { NOVENAS, type Novena, type NovenaFeast } from '@/constants/novenas';
import { formatDay, type Language, type Translate } from '@/utils/languages';
import { addDays, fromDayKey } from '@/utils/life-plan';
import { nextNovenaDates, NOVENA_LENGTH } from '@/utils/novena-dates';

export const MAX_TITLE_LENGTH = 80;

const CUSTOM_PREFIX = 'custom-';

export const customNovenaId = (id: string) => `${CUSTOM_PREFIX}${id}`;

/** Not in the list of the app: the person wrote the name and the date of the feast. */
export const isCustomNovena = ({ id }: Pick<Novena, 'id'>) =>
  !NOVENAS.some((novena) => novena.id === id);

/** A row of the table novena_reminders. */
export type NovenaReminderRow = {
  novena_id: string;
  title: string;
  feast_month: number | null;
  feast_day: number | null;
  easter_offset: number | null;
};

export function toRow({ id, title, feast }: Novena): NovenaReminderRow {
  const isMovable = 'easterOffset' in feast;
  return {
    novena_id: id,
    title,
    feast_month: isMovable ? null : feast.month,
    feast_day: isMovable ? null : feast.day,
    easter_offset: isMovable ? feast.easterOffset : null,
  };
}

export function fromRow(row: NovenaReminderRow): Novena {
  return {
    id: row.novena_id,
    title: row.title,
    feast:
      row.easter_offset !== null
        ? { easterOffset: row.easter_offset }
        : { month: row.feast_month ?? 1, day: row.feast_day ?? 1 },
  };
}

/** The next one to start comes first. */
export function sortByStart(novenas: Novena[], today: string): Novena[] {
  const startOf = (novena: Novena) => nextNovenaDates(novena, today).start;
  return [...novenas].sort((a, b) => startOf(a).localeCompare(startOf(b)));
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** 1 to 9 during the novena, 0 on the day before it, and null on any other day. */
export function novenaDayOn(novena: Pick<Novena, 'feast'>, today: string): number | null {
  const { start } = nextNovenaDates(novena, today);
  const day = Math.round((fromDayKey(today).getTime() - fromDayKey(start).getTime()) / DAY_MS) + 1;
  return day >= 0 && day <= NOVENA_LENGTH ? day : null;
}

/** Says when the novena is, in the language of "t", which comes from useLanguage(). */
export function describeNovena(
  novena: Pick<Novena, 'feast'>,
  today: string,
  language: Language,
  t: Translate,
): string {
  const { start, end } = nextNovenaDates(novena, today);
  const day = novenaDayOn(novena, today);

  if (day === null) {
    return t('De {start} a {end}', {
      start: formatDay(start, language),
      end: formatDay(end, language),
    });
  }

  return day === 0
    ? t('Começa amanhã, {start}', { start: formatDay(start, language) })
    : t('Hoje é o dia {day} de 9', { day });
}

/** Adds the slash while the person types only digits. */
export function maskMonthDay(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 4);
  return [digits.slice(0, 2), digits.slice(2)].filter(Boolean).join('/');
}

/** Reads "DD/MM", or "MM/DD" in English. Returns null for a day that no year has. */
export function parseMonthDay(text: string, language: Language): NovenaFeast | null {
  const match = /^(\d{2})\/(\d{2})$/.exec(text.trim());

  if (!match) {
    return null;
  }

  const [first, second] = [Number(match[1]), Number(match[2])];
  const [day, month] = language === 'en-US' ? [second, first] : [first, second];
  // 2028 has February 29.
  const key = `2028-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return month >= 1 && month <= 12 && day >= 1 && addDays(key, 0) === key ? { month, day } : null;
}
