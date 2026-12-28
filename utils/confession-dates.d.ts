export type ConfessionReminder = {
  dueOn: string;
  daysLeft: number;
  status: 'ok' | 'soon' | 'today' | 'late';
};

export function toDateKey(date: Date): string;
export function parseBrazilianDate(text: string, today: string): string | null;
export function formatBrazilianDate(key: string): string;
export function maskBrazilianDate(text: string): string;
export function addOneMonth(key: string): string;
export function getReminder(lastConfession: string | null, today: string): ConfessionReminder | null;
export function describeReminder(reminder: ConfessionReminder): string;
export function getCalendarStart(dueOn: string | null, today: string): string;
export function buildGoogleCalendarUrl(start: string): string;
export function buildCalendarFile(start: string, now: Date): string;
