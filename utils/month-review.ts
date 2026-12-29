import type { Practice } from '@/utils/life-plan';

/** Where the last review of each month waits, so that opening the screen never asks the AI again. */
export const reviewsKey = (userId: string) => `@daily-prayers/month-reviews/${userId}`;

export type NamedCount = { name: string; count: number };

/**
 * All that the AI receives: numbers, and names from the lists of the app. Notes, confessions,
 * the examination of conscience and the titles of the life plan stay out.
 */
export type MonthFacts = {
  /** "YYYY-MM" */
  month: string;
  isOver: boolean;
  prayerDays: number;
  prayers: number;
  rosaries: number;
  topPrayers: NamedCount[];
  rosaryKinds: NamedCount[];
  masses: number;
  sundayMasses: number;
};

type Records = {
  prayersByDay: Record<string, string[]>;
  practices: Pick<Practice, 'id' | 'category' | 'tracker'>[];
  marksByPractice: Record<string, string[]>;
  massDays: string[];
  rosaries: { day: string; chapletId: string; quantity: number }[];
};

type Names = {
  prayer: (id: string) => string | undefined;
  chaplet: (id: string) => string;
};

const MAX_NAMES = 5;

function mostCommon(counts: Map<string, number>): NamedCount[] {
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, MAX_NAMES);
}

/** The month of the given day and the one before, which is as far as the marks on the device go. */
export function reviewMonths(today: string): [current: string, previous: string] {
  const [year, month] = today.split('-').map(Number);
  const previous =
    month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, '0')}`;
  return [today.slice(0, 7), previous];
}

export function buildMonthFacts(
  month: string,
  today: string,
  { prayersByDay, practices, marksByPractice, massDays, rosaries }: Records,
  names: Names,
): MonthFacts {
  const isInMonth = (day: string) => day.startsWith(`${month}-`) && day <= today;
  const days = new Set<string>();
  const prayerCounts = new Map<string, number>();
  const chapletCounts = new Map<string, number>();
  const add = (counts: Map<string, number>, name: string, amount: number) =>
    counts.set(name, (counts.get(name) ?? 0) + amount);
  let prayers = 0;

  for (const [day, ids] of Object.entries(prayersByDay)) {
    if (isInMonth(day) && ids.length > 0) {
      days.add(day);
      prayers += ids.length;

      for (const id of ids) {
        const name = names.prayer(id);

        if (name) {
          add(prayerCounts, name, 1);
        }
      }
    }
  }

  for (const { id, category, tracker } of practices) {
    if (category === 'prayer' && !tracker) {
      const done = (marksByPractice[id] ?? []).filter(isInMonth);
      done.forEach((day) => days.add(day));
      prayers += done.length;
    }
  }

  const prayed = rosaries.filter(({ day }) => isInMonth(day));

  for (const { day, chapletId, quantity } of prayed) {
    days.add(day);
    add(chapletCounts, names.chaplet(chapletId), quantity);
  }

  const masses = massDays.filter(isInMonth);

  return {
    month,
    isOver: today.slice(0, 7) > month,
    prayerDays: days.size,
    prayers,
    rosaries: prayed.reduce((sum, { quantity }) => sum + quantity, 0),
    topPrayers: mostCommon(prayerCounts),
    rosaryKinds: mostCommon(chapletCounts),
    masses: masses.length,
    sundayMasses: masses.filter((day) => new Date(`${day}T12:00:00Z`).getUTCDay() === 0).length,
  };
}

export const hasRecords = ({ prayers, rosaries, masses }: MonthFacts) =>
  prayers + rosaries + masses > 0;
