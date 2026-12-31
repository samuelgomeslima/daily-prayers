import type { Novena } from '@/constants/novenas';
import { addDays, fromDayKey } from '@/utils/life-plan';
import { easterOf } from '@/utils/liturgical-calendar';

export const NOVENA_LENGTH = 9;

export type NovenaDates = { start: string; end: string; feast: string };

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * The nine days before the feast of a year. The last one is the eve. The feast is always on its
 * traditional date, also in a year when the calendar moves the celebration.
 */
export function novenaDates({ feast }: Pick<Novena, 'feast'>, year: number): NovenaDates {
  const day =
    'easterOffset' in feast
      ? addDays(easterOf(year), feast.easterOffset)
      : `${year}-${pad(feast.month)}-${pad(feast.day)}`;
  return { start: addDays(day, -NOVENA_LENGTH), end: addDays(day, -1), feast: day };
}

/** The novena under way on a day, or the next one to start. */
export function nextNovenaDates(novena: Pick<Novena, 'feast'>, today: string): NovenaDates {
  const year = Number(today.slice(0, 4));
  const dates = novenaDates(novena, year);
  return dates.end >= today ? dates : novenaDates(novena, year + 1);
}

/**
 * Which of the nine days to pray today. Whoever prayed it yesterday goes on to the day after the
 * one they read, because a novena may start on any date. Otherwise it is the day of the calendar,
 * or the first one.
 */
export function novenaDay(
  novena: Pick<Novena, 'feast'>,
  readOn: (day: string) => number | undefined,
  today: string,
): number {
  const readToday = readOn(today);
  const readYesterday = readOn(addDays(today, -1));

  if (readToday) {
    return readToday;
  }

  if (readYesterday) {
    return (readYesterday % NOVENA_LENGTH) + 1;
  }

  const { start } = nextNovenaDates(novena, today);
  return start <= today ? daysBetween(start, today) + 1 : 1;
}

const daysBetween = (from: string, to: string) =>
  Math.round((fromDayKey(to).getTime() - fromDayKey(from).getTime()) / 86_400_000);
