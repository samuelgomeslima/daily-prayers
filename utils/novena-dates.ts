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

/** How many days in a row were prayed, up to today, or up to yesterday while today waits. */
function daysInARow(prayedDays: string[], today: string): number {
  let day = prayedDays.includes(today) ? today : addDays(today, -1);
  let count = 0;

  while (prayedDays.includes(day)) {
    count += 1;
    day = addDays(day, -1);
  }

  return count;
}

/**
 * Which of the nine days to pray today. Whoever is praying it follows their own count, because a
 * novena may start on any date. Otherwise it is the day of the calendar, or the first one.
 */
export function novenaDay(novena: Pick<Novena, 'feast'>, prayedDays: string[], today: string) {
  const count = daysInARow(prayedDays, today);

  if (count > 0) {
    const next = prayedDays.includes(today) ? count : count + 1;
    return ((next - 1) % NOVENA_LENGTH) + 1;
  }

  const { start } = nextNovenaDates(novena, today);
  return start <= today ? daysBetween(start, today) + 1 : 1;
}

const daysBetween = (from: string, to: string) =>
  Math.round((fromDayKey(to).getTime() - fromDayKey(from).getTime()) / 86_400_000);
