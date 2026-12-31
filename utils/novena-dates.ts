import type { Novena } from '@/constants/novenas';
import { addDays } from '@/utils/life-plan';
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
