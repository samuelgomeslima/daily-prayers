// Which counter each prayed chaplet belongs to, and which chaplet a practice of the plan means.

import { fromDayKey, toDayKey } from '@/utils/life-plan';

export type PrayedChaplet = { id: string; chaplet_id: string; quantity: number; prayed_at: string };

export type RosaryCount = { today: number; thisMonth: number; total: number };

/** The daily chaplet, whatever its mysteries. Those prayed in the app are "rosary-joyful" and so on. */
export const DAILY_CHAPLET = 'rosary';
export const FULL_ROSARY = 'dominican-rosary';
/** Added by hand before the app asked which chaplet it was. */
export const UNKNOWN_CHAPLET = 'manual';

/** The full Rosary covers the four sets of mysteries, so it is saved as four chaplets. */
export const quantityOf = (chapletId: string) => (chapletId === FULL_ROSARY ? 4 : 1);

export const counterOf = (chapletId: string) =>
  chapletId.startsWith(`${DAILY_CHAPLET}-`) ? DAILY_CHAPLET : chapletId;

const isSameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
const isSameDay = (a: Date, b: Date) => isSameMonth(a, b) && a.getDate() === b.getDate();

const noCount = (): RosaryCount => ({ today: 0, thisMonth: 0, total: 0 });

/**
 * Counts by the calendar of the device. "all" is in chaplets, where a full Rosary is worth four,
 * and "byCounter" is in times prayed, where it is one.
 */
export function countRosaries(items: PrayedChaplet[], now: Date) {
  const all = noCount();
  const byCounter: Record<string, RosaryCount> = {};
  // One just sent may still be in the list of those waiting on the device.
  const unique = new Map(items.map((item) => [item.id, item]));

  for (const { chaplet_id: chapletId, quantity, prayed_at: prayedAt } of unique.values()) {
    const date = new Date(prayedAt);
    const count = (byCounter[counterOf(chapletId)] ??= noCount());
    const add = (target: RosaryCount, amount: number) => {
      target.total += amount;
      target.thisMonth += isSameMonth(date, now) ? amount : 0;
      target.today += isSameDay(date, now) ? amount : 0;
    };

    add(all, quantity);
    add(count, quantity / quantityOf(chapletId));
  }

  return { all, byCounter };
}

// The titles may be in any language of the app.
const CHAPLET_WORDS: [RegExp, string][] = [
  [/misericordia|mercy/, 'divine-mercy-chaplet'],
  [/sao jose|(saint|st\.?) joseph|san giuseppe/, 'saint-joseph-chaplet'],
  [/imaculado|immaculate|immacolato/, 'immaculate-heart-chaplet'],
  [/bizantin|byzantine|chotki/, 'byzantine-chaplet'],
  [/terco missionario|missionary|rosario missionario/, 'missionary-chaplet'],
];

const CHAPLET = /\b(terco|chaplet|coroncina|corona|rosario|rosary)\b/;
/**
 * In Portuguese the "Rosário", with its accent, is the full one, and the daily chaplet is the
 * "terço". In English and in Italian the daily one is the rosary, and the full one says so.
 */
const FULL = /\bros\u00e1rio\b|\b(full|whole|complete) rosary\b|\brosario (completo|intero)\b/;

/**
 * The chaplet that a practice of the life plan asks for, by its title: the id of a chaplet,
 * "today" for the mysteries of the day, or null when it is not a chaplet.
 */
export function chapletOfPractice(title: string): string | null {
  const written = title.normalize('NFC').toLowerCase();
  const text = written.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (!CHAPLET.test(text)) {
    return null;
  }

  const known = CHAPLET_WORDS.find(([words]) => words.test(text));
  return known?.[1] ?? (FULL.test(written) && !/\bterco\b/.test(text) ? FULL_ROSARY : 'today');
}

/**
 * The row of the counter that goes with the mark of a practice on one day. The id always comes out
 * the same, on any device, so marking again never counts twice and unmarking finds what to remove.
 */
export const planChapletId = (practiceId: string, day: string) =>
  `${practiceId.slice(0, -8)}${day.replaceAll('-', '')}`;

/** What marking the practice adds to the counter, or null when it is not a chaplet. */
export function planChaplet(
  practice: { id: string; title: string; tracker: string | null },
  day: string,
  now: Date,
  /** The chaplet prayed, when it is known better than by the title. */
  prayed?: string,
): PrayedChaplet | null {
  const asked = practice.tracker ? null : chapletOfPractice(practice.title);
  const chapletId = prayed ?? (asked === 'today' ? DAILY_CHAPLET : asked);

  if (!chapletId) {
    return null;
  }

  return {
    id: planChapletId(practice.id, day),
    chaplet_id: chapletId,
    quantity: quantityOf(chapletId),
    prayed_at: (day === toDayKey(now) ? now : fromDayKey(day)).toISOString(),
  };
}

/** The chaplets of the counter with the changes that the database has not confirmed yet. */
export function withChapletChanges(
  items: PrayedChaplet[],
  changes: { row: PrayedChaplet; remove: boolean }[],
): PrayedChaplet[] {
  const changed = new Set(changes.map(({ row }) => row.id));
  return [
    ...items.filter(({ id }) => !changed.has(id)),
    ...changes.filter(({ remove }) => !remove).map(({ row }) => row),
  ];
}

/**
 * The practice fulfilled by a chaplet just prayed. "waiting" are those still to do, in the order
 * of the screen. One chaplet fulfils one practice, first the one from which it was opened.
 */
export function practiceFulfilledBy<T extends { id: string; title: string; tracker: string | null }>(
  chapletId: string,
  waiting: T[],
  openedFrom?: string,
): T | undefined {
  const counter = counterOf(chapletId);
  const asked = counter === DAILY_CHAPLET ? 'today' : counter;
  const matching = waiting.filter(
    ({ title, tracker }) => !tracker && chapletOfPractice(title) === asked,
  );
  return matching.find(({ id }) => id === openedFrom) ?? matching[0];
}
