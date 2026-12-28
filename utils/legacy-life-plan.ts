import * as FileSystem from 'expo-file-system/legacy';

import { createId } from '@/hooks/use-rosary-counter';
import type { Change } from '@/utils/devotion-sync';
import { addDays, type PracticeFrequency } from '@/utils/life-plan';

// Older versions of the phone app kept the plan in this file. The web never had it.
const LEGACY_FILE = FileSystem.documentDirectory
  ? `${FileSystem.documentDirectory}life-plan.json`
  : null;

type LegacyPractice = {
  id?: string;
  title?: string;
  description?: string;
  frequency?: string;
  isDefault?: boolean;
  completedPeriods?: string[];
};

/** "2026-12-28", "2026-12" or "2026-W53" to a day inside that period. */
function periodToDay(period: string): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(period)) {
    return period;
  }

  if (/^\d{4}-\d{2}$/.test(period)) {
    return `${period}-01`;
  }

  const week = /^(\d{4})-W(\d{2})$/.exec(period);

  if (!week) {
    return null;
  }

  const firstDay = `${week[1]}-01-01`;
  const offset = (Number(week[2]) - 1) * 7 - new Date(Number(week[1]), 0, 1).getDay();
  return addDays(firstDay, Math.max(0, offset));
}

/** The plan saved by an older version, unless it is the standard one that was never used. */
export async function readLegacyLifePlan(): Promise<Change[]> {
  if (!LEGACY_FILE || !(await FileSystem.getInfoAsync(LEGACY_FILE)).exists) {
    return [];
  }

  const stored = JSON.parse(await FileSystem.readAsStringAsync(LEGACY_FILE));
  const practices: LegacyPractice[] = Array.isArray(stored?.practices) ? stored.practices : [];
  const wasUsed = practices.some(
    (practice) => !practice.isDefault || (practice.completedPeriods?.length ?? 0) > 0,
  );

  if (!wasUsed) {
    return [];
  }

  return practices.flatMap((practice): Change[] => {
    const tracker =
      practice.id === 'holy-mass' ? 'mass' : practice.id === 'confession' ? 'confession' : null;
    const id = createId();
    const frequency: PracticeFrequency =
      practice.frequency === 'weekly' || practice.frequency === 'monthly'
        ? practice.frequency
        : 'daily';
    // These old marks only told the week or the month, so they cannot go to a calendar.
    const days = tracker ? [] : (practice.completedPeriods ?? []).map(periodToDay);

    return [
      {
        id: createId(),
        table: 'life_plan_practices',
        remove: false,
        row: {
          id,
          title: practice.title?.trim().slice(0, 120) || 'Prática sem título',
          description: practice.description?.slice(0, 500) ?? '',
          // The form only keeps the link with a calendar for sacraments.
          category: tracker ? 'sacrament' : 'other',
          frequency,
          weekdays: [],
          time_of_day: null,
          tracker,
          created_at: new Date().toISOString(),
        },
      },
      ...days
        .filter((day) => day !== null)
        .map(
          (day): Change => ({
            id: createId(),
            table: 'life_plan_marks',
            remove: false,
            row: { practice_id: id, done_on: day },
          }),
        ),
    ];
  });
}

export async function removeLegacyLifePlan() {
  if (LEGACY_FILE) {
    await FileSystem.deleteAsync(LEGACY_FILE, { idempotent: true });
  }
}
