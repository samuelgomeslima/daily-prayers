import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';

import { useDevotion } from '@/contexts/devotion-context';
import {
  comparePractices,
  isDueOn,
  isFlexible,
  marksInPeriod,
  type Practice,
} from '@/utils/life-plan';

/** The life plan as seen on one day, to show and to mark. */
export function useDayPlan(day: string) {
  const router = useRouter();
  const devotion = useDevotion();
  const { practices, marksByPractice, massDays, confessionDays, refresh } = devotion;

  // The confession screen writes its dates straight to the account; bring them when coming back.
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const sorted = [...practices].sort(comparePractices);
  const doneDays = (practice: Practice) =>
    practice.tracker === 'mass'
      ? massDays
      : practice.tracker === 'confession'
        ? confessionDays
        : (marksByPractice[practice.id] ?? []);
  const marksOf = (practice: Practice) => marksInPeriod(practice, day, doneDays(practice));

  const dueToday = sorted.filter((practice) => !isFlexible(practice) && isDueOn(practice, day));

  const toggle = (practice: Practice) => {
    const marks = marksOf(practice);

    if (practice.tracker) {
      const isMass = practice.tracker === 'mass';

      // Only the day on screen: the other days are facts of their own calendar.
      if (marks.length > 0 && !marks.includes(day)) {
        router.push(isMass ? '/mass' : '/confession', { withAnchor: true });
      } else {
        void (isMass ? devotion.setMass : devotion.setConfession)(day, marks.length === 0);
      }
    } else if (marks.length > 0) {
      void devotion.setPracticeMarks(practice.id, marks, false);
    } else {
      void devotion.setPracticeMarks(practice.id, [day], true);
    }
  };

  return {
    dueToday,
    thisWeek: sorted.filter(
      (practice) => isFlexible(practice) && practice.frequency === 'weekly',
    ),
    thisMonth: sorted.filter((practice) => practice.frequency === 'monthly'),
    otherDays: sorted.filter((practice) => !isDueOn(practice, day)),
    doneCount: dueToday.filter((practice) => marksOf(practice).length > 0).length,
    marksOf,
    isMarkedOn: (other: string) =>
      practices.some((practice) => doneDays(practice).includes(other)),
    toggle,
  };
}
