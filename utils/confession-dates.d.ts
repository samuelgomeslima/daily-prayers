import type { Language, Translate } from '@/utils/languages';

export type ConfessionReminder = {
  dueOn: string;
  daysLeft: number;
  status: 'ok' | 'soon' | 'today' | 'late';
};

export function toDateKey(date: Date): string;
export function parseDate(text: string, today: string, language: Language): string | null;
export function maskDate(text: string): string;
export function addOneMonth(key: string): string;
export function getReminder(lastConfession: string | null, today: string): ConfessionReminder | null;
export function describeReminder(
  reminder: ConfessionReminder,
  language: Language,
  t: Translate,
): string;
export function getCalendarStart(dueOn: string | null, today: string): string;
export function buildGoogleCalendarUrl(start: string, t: Translate): string;
export function buildCalendarFile(start: string, now: Date, t: Translate): string;
