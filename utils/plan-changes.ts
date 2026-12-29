import type { PracticeValues } from '@/constants/life-plan';
import type { Practice } from '@/utils/life-plan';

/** What the AI answers. "ref" is the position of the practice in the list sent to it, from 1. */
export type PlanChange =
  | { action: 'add'; values: Partial<PracticeValues> & { title: string } }
  | { action: 'edit'; ref: number; values: Partial<PracticeValues> }
  | { action: 'remove'; ref: number };

export type PlanProposal = { changes: PlanChange[]; message: string };

/** A change ready to be shown to the person and, if they agree, saved. */
export type ReviewedChange =
  | { action: 'add'; after: PracticeValues }
  | { action: 'edit'; before: Practice; after: Practice }
  | { action: 'remove'; before: Practice };

/** The same rules as the form: days only by the week, calendars only for a sacrament. */
function tidy<T extends PracticeValues>(values: T): T {
  return {
    ...values,
    weekdays: values.frequency === 'weekly' ? [...values.weekdays].sort() : [],
    tracker: values.category === 'sacrament' ? values.tracker : null,
  };
}

/** Puts the changes over the practices sent to the AI, leaving out those that change nothing. */
export function reviewChanges(changes: PlanChange[], practices: Practice[]): ReviewedChange[] {
  const added: ReviewedChange[] = [];
  const edited = new Map<Practice, Partial<PracticeValues>>();
  const removed = new Set<Practice>();

  for (const change of changes) {
    if (change.action === 'add') {
      added.push({
        action: 'add',
        after: tidy({
          description: '',
          category: 'prayer',
          frequency: 'daily',
          weekdays: [],
          time_of_day: null,
          tracker: null,
          ...change.values,
        }),
      });
      continue;
    }

    const practice = practices[change.ref - 1];

    if (practice && change.action === 'remove') {
      removed.add(practice);
    } else if (practice && change.action === 'edit') {
      edited.set(practice, { ...edited.get(practice), ...change.values });
    }
  }

  return [
    ...added,
    ...[...edited].flatMap(([before, values]): ReviewedChange[] => {
      const after = tidy({ ...before, ...values });
      const isSame = (Object.keys(after) as (keyof Practice)[]).every(
        (key) => String(after[key]) === String(before[key]),
      );
      return isSame || removed.has(before) ? [] : [{ action: 'edit', before, after }];
    }),
    ...[...removed].map((before): ReviewedChange => ({ action: 'remove', before })),
  ];
}
