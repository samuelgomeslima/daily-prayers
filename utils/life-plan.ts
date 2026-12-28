// Dates and schedule rules shared by the life plan, the prayer marks and the Mass calendar.
// A day is always a "YYYY-MM-DD" key on the person's own calendar, never a moment in UTC.

export type PracticeCategory = 'prayer' | 'reading' | 'sacrament' | 'other';
export type PracticeFrequency = 'daily' | 'weekly' | 'monthly';

export type Practice = {
  id: string;
  title: string;
  description: string;
  category: PracticeCategory;
  frequency: PracticeFrequency;
  /** Only for weekly practices, 0 is Sunday. Empty means any day of the week. */
  weekdays: number[];
  /** "HH:MM" or null. */
  time_of_day: string | null;
  /** These read and write the Mass calendar or the confession dates, not marks of their own. */
  tracker: 'mass' | 'confession' | null;
  created_at: string;
};

export const WEEKDAY_NAMES = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];
export const WEEKDAY_LETTERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
export const MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const pad = (value: number) => String(value).padStart(2, '0');

export function toDayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Noon, so that daylight saving changes never move the date to another day. */
export function fromDayKey(day: string): Date {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date, 12);
}

export function addDays(day: string, amount: number): string {
  const date = fromDayKey(day);
  date.setDate(date.getDate() + amount);
  return toDayKey(date);
}

export const weekdayOf = (day: string) => fromDayKey(day).getDay();

/** "seg., 28 de dezembro" */
export function formatDay(day: string): string {
  const date = fromDayKey(day);
  return `${WEEKDAY_NAMES[date.getDay()]}, ${date.getDate()} de ${MONTH_NAMES[date.getMonth()]}`;
}

/** The weeks of a month, from Sunday to Saturday, with null outside of the month. */
export function monthWeeks(year: number, month: number): (string | null)[][] {
  const cells: (string | null)[] = Array(new Date(year, month, 1, 12).getDay()).fill(null);
  const length = new Date(year, month + 1, 0, 12).getDate();

  for (let date = 1; date <= length; date += 1) {
    cells.push(`${year}-${pad(month + 1)}-${pad(date)}`);
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

type Schedule = Pick<Practice, 'frequency' | 'weekdays'>;

/** Practices for "any day" of the week or month, as opposed to those due on a given day. */
export function isFlexible(practice: Schedule): boolean {
  return (
    practice.frequency === 'monthly' ||
    (practice.frequency === 'weekly' && practice.weekdays.length === 0)
  );
}

export function isDueOn(practice: Schedule, day: string): boolean {
  return (
    practice.frequency !== 'weekly' ||
    practice.weekdays.length === 0 ||
    practice.weekdays.includes(weekdayOf(day))
  );
}

/** First and last day in which one mark is enough to fulfil the practice. */
export function periodOf(practice: Schedule, day: string): [string, string] {
  if (!isFlexible(practice)) {
    return [day, day];
  }

  if (practice.frequency === 'monthly') {
    const date = fromDayKey(day);
    const last = new Date(date.getFullYear(), date.getMonth() + 1, 0, 12);
    return [`${day.slice(0, 7)}-01`, toDayKey(last)];
  }

  const start = addDays(day, -weekdayOf(day));
  return [start, addDays(start, 6)];
}

/** The marks that fulfil the practice on the given day, oldest first. */
export function marksInPeriod(practice: Schedule, day: string, doneDays: string[]): string[] {
  const [start, end] = periodOf(practice, day);
  return doneDays.filter((done) => done >= start && done <= end).sort();
}

export function describeSchedule(practice: Schedule): string {
  if (practice.frequency === 'daily') {
    return 'Todos os dias';
  }

  if (practice.frequency === 'monthly') {
    return 'Uma vez por mês';
  }

  return practice.weekdays.length === 0
    ? 'Uma vez por semana'
    : [...practice.weekdays]
        .sort()
        .map((weekday) => WEEKDAY_NAMES[weekday])
        .join(', ');
}

/** By time of day, with the untimed ones last, in the order they were added. */
export function comparePractices(a: Practice, b: Practice): number {
  return (
    (a.time_of_day ?? '99').localeCompare(b.time_of_day ?? '99') ||
    Date.parse(a.created_at) - Date.parse(b.created_at) ||
    a.title.localeCompare(b.title)
  );
}

/** Accepts "7", "7h", "730", "7:30", "19h30". Returns "HH:MM", or null when it is not a time. */
export function parseTime(text: string): string | null {
  const match = /^(\d{1,2})(?:\s*[:h.]?\s*(\d{2})|\s*h)?$/i.exec(text.trim());

  if (!match) {
    return null;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  return hours < 24 && minutes < 60 ? `${pad(hours)}:${pad(minutes)}` : null;
}
