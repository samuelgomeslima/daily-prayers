// What the person tells the assistant that they did, turned into marks. The AI only points to
// options of the list made here, and the rules of what to mark are the ones of the screens.

import { type PracticeValues, SUGGESTED_PRACTICES } from '@/constants/life-plan';
import { ROSARY_COUNTERS } from '@/constants/rosary-sequences';
import { translate } from '@/utils/i18n';
import { type Language, LANGUAGES } from '@/utils/languages';
import {
  comparePractices,
  fromDayKey,
  isDueOn,
  isFlexible,
  marksInPeriod,
  type Practice,
  toDayKey,
} from '@/utils/life-plan';
import {
  chapletOfPractice,
  DAILY_CHAPLET,
  type PrayedChaplet,
  practiceFulfilledBy,
  quantityOf,
} from '@/utils/rosary-counters';

type Target =
  | { kind: 'practice'; practice: Practice }
  | { kind: 'chaplet'; chapletId: string }
  | { kind: 'mass' | 'confession' }
  | { kind: 'prayer'; prayerId: string }
  | { kind: 'suggestion'; values: PracticeValues };

export type RecordOption = {
  title: string;
  group: 'plan' | 'app' | 'suggestion';
  target: Target;
};

/** What the AI answers. "ref" is the position in the list of options, from 1. */
export type RecordAnswer = {
  items: { ref: number; day: string; times: number }[];
  notUnderstood: boolean;
  /** Where to find help, for someone who may be in danger. */
  help?: string;
};

/** One thing to save, or to take back. */
export type RecordAction =
  | { kind: 'practice'; practice: Practice; day: string; chapletId?: string }
  | { kind: 'chaplet'; row: PrayedChaplet }
  | { kind: 'mass' | 'confession'; day: string }
  | { kind: 'prayer'; day: string; prayerId: string };

export type RecordResult = {
  title: string;
  day: string;
  times: number;
  /** "missing" is a common practice that is not in the plan, and can be added with "values". */
  status: 'saved' | 'already' | 'notDue' | 'missing';
  actions: RecordAction[];
  /** A chaplet counted besides the one that the plan already had. */
  isExtra?: boolean;
  values?: PracticeValues;
};

export type Marks = {
  practices: Practice[];
  marksByPractice: Record<string, string[]>;
  massDays: string[];
  confessionDays: string[];
  prayersByDay: Record<string, string[]>;
};

/** Everything that can be recorded: the plan, what the app counts, and practices to add. */
export function recordOptions(
  practices: Practice[],
  prayers: { id: string; title: string }[],
  language: Language,
): RecordOption[] {
  const t = (text: string) => translate(language, text);
  const app: RecordOption[] = [
    ...ROSARY_COUNTERS.map(({ id, name }): RecordOption => ({
      title: t(name),
      group: 'app',
      target: { kind: 'chaplet', chapletId: id },
    })),
    { title: t('Santa Missa'), group: 'app', target: { kind: 'mass' } },
    { title: t('Confissão'), group: 'app', target: { kind: 'confession' } },
    ...prayers.map(({ id, title }): RecordOption => ({
      title,
      group: 'app',
      target: { kind: 'prayer', prayerId: id },
    })),
  ];
  const taken = new Set([...practices, ...app].map(({ title }) => title.toLowerCase()));

  return [
    ...[...practices].sort(comparePractices).map((practice): RecordOption => ({
      title: practice.title,
      group: 'plan',
      target: { kind: 'practice', practice },
    })),
    ...app,
    // The plan keeps the titles in the language in which they were added.
    ...SUGGESTED_PRACTICES.filter(
      ({ title, tracker }) =>
        !tracker &&
        chapletOfPractice(title) === null &&
        LANGUAGES.every(({ value }) => !taken.has(translate(value, title).toLowerCase())),
    ).map((values): RecordOption => ({
      title: t(values.title),
      group: 'suggestion',
      target: { kind: 'suggestion', values: { ...values, title: t(values.title) } },
    })),
  ];
}

/** Decides what to save for each item of the answer. Nothing is saved here. */
export function planRecords(
  items: RecordAnswer['items'],
  options: RecordOption[],
  marks: Marks,
  now: Date,
  createId: () => string,
): RecordResult[] {
  // The items before in the same request also count, so that two chaplets do not mark one practice.
  const marked: RecordAction[] = [];

  const doneDays = (practice: Practice) => [
    ...(marks.marksByPractice[practice.id] ?? []),
    ...marked.flatMap((action) =>
      action.kind === 'practice' && action.practice.id === practice.id ? [action.day] : [],
    ),
  ];
  const isDone = (practice: Practice, day: string) =>
    marksInPeriod(practice, day, doneDays(practice)).length > 0;

  /** As in the screen of the rosaries: the practice that waits for the chaplet is what counts it. */
  const prayChaplet = (chapletId: string, day: string, askedFor?: string): RecordAction => {
    const order = (practice: Practice) =>
      practice.frequency === 'monthly' ? 2 : isFlexible(practice) ? 1 : 0;
    const waiting = marks.practices
      .filter((practice) => isDueOn(practice, day) && !isDone(practice, day))
      .sort((a, b) => order(a) - order(b) || comparePractices(a, b));
    const practice = practiceFulfilledBy(chapletId, waiting, askedFor);

    return practice
      ? { kind: 'practice', practice, day, chapletId }
      : {
          kind: 'chaplet',
          row: {
            id: createId(),
            chaplet_id: chapletId,
            quantity: quantityOf(chapletId),
            prayed_at: (day === toDayKey(now) ? now : fromDayKey(day)).toISOString(),
          },
        };
  };

  const once = (action: RecordAction, isAlready: boolean) => {
    const isRepeated = marked.some(
      (other) => JSON.stringify(other) === JSON.stringify(action),
    );

    if (isAlready || isRepeated) {
      return { status: 'already' as const, actions: [] };
    }

    marked.push(action);
    return { status: 'saved' as const, actions: [action] };
  };

  return items.flatMap(({ ref, day, times }): RecordResult[] => {
    const option = options[ref - 1];

    if (!option || day > toDayKey(now)) {
      return [];
    }

    const { title, target } = option;
    const result = { title, day, times: 1 };
    const tracker = target.kind === 'practice' ? target.practice.tracker : target.kind;

    if (tracker === 'mass') {
      return [{ ...result, ...once({ kind: 'mass', day }, marks.massDays.includes(day)) }];
    }

    if (tracker === 'confession') {
      return [{ ...result, ...once({ kind: 'confession', day }, marks.confessionDays.includes(day)) }];
    }

    if (target.kind === 'prayer') {
      const { prayerId } = target;
      const isAlready = marks.prayersByDay[day]?.includes(prayerId) ?? false;
      return [{ ...result, ...once({ kind: 'prayer', day, prayerId }, isAlready) }];
    }

    if (target.kind === 'suggestion') {
      return [{ ...result, status: 'missing', actions: [], values: target.values }];
    }

    const practice = target.kind === 'practice' ? target.practice : undefined;
    const asked = target.kind === 'chaplet' ? target.chapletId : chapletOfPractice(title);

    if (asked) {
      const chapletId = asked === 'today' ? DAILY_CHAPLET : asked;
      const wasDone =
        practiceFulfilledBy(
          chapletId,
          marks.practices.filter((other) => isDueOn(other, day) && isDone(other, day)),
        ) !== undefined;
      const actions = Array.from({ length: times }, () => {
        const action = prayChaplet(chapletId, day, practice?.id);
        marked.push(action);
        return action;
      });
      const isExtra = wasDone && actions.every(({ kind }) => kind === 'chaplet');
      return [{ ...result, times, status: 'saved', actions, isExtra }];
    }

    if (!practice) {
      return [];
    }

    return isDueOn(practice, day)
      ? [{ ...result, ...once({ kind: 'practice', practice, day }, isDone(practice, day)) }]
      : [{ ...result, status: 'notDue', actions: [] }];
  });
}
