// Dates are "YYYY-MM-DD" strings in the person's own calendar, never instants, so that a
// confession does not change day because of the time zone.

const pad = (value) => String(value).padStart(2, '0');

function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatDate(key, language) {
  const [year, month, day] = key.split('-');
  return language === 'en-US' ? `${month}/${day}/${year}` : `${day}/${month}/${year}`;
}

function splitKey(key) {
  return key.split('-').map(Number);
}

/** Reads "DD/MM/AAAA", or "MM/DD/YYYY" in English. Returns null for impossible or future dates. */
function parseDate(text, today, language) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());

  if (!match) {
    return null;
  }

  const [, first, second, year] = match;
  const [day, month] = language === 'en-US' ? [second, first] : [first, second];
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const isReal =
    Number(year) >= 1900 &&
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day);
  const key = `${year}-${month}-${day}`;

  return isReal && key <= today ? key : null;
}

/** Adds the slashes while the person types only digits. */
function maskDate(text) {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

/** Same day of the next month, or its last day when the month is shorter. */
function addOneMonth(key) {
  const [year, month, day] = splitKey(key);
  const lastDay = new Date(year, month + 1, 0).getDate();
  return toDateKey(new Date(year, month, Math.min(day, lastDay)));
}

function addDays(key, days) {
  const [year, month, day] = splitKey(key);
  return toDateKey(new Date(year, month - 1, day + days));
}

function daysBetween(from, to) {
  const [fromYear, fromMonth, fromDay] = splitKey(from);
  const [toYear, toMonth, toDay] = splitKey(to);
  return Math.round(
    (Date.UTC(toYear, toMonth - 1, toDay) - Date.UTC(fromYear, fromMonth - 1, fromDay)) / 86400000,
  );
}

const SOON_DAYS = 3;

/** When the next monthly confession is due, given the date of the last one. */
function getReminder(lastConfession, today) {
  if (!lastConfession) {
    return null;
  }

  const dueOn = addOneMonth(lastConfession);
  const daysLeft = daysBetween(today, dueOn);
  const status = daysLeft < 0 ? 'late' : daysLeft === 0 ? 'today' : daysLeft <= SOON_DAYS ? 'soon' : 'ok';

  return { dueOn, daysLeft, status };
}

/** Says it in the language of "t", which comes from useLanguage(). */
function describeReminder({ status, daysLeft, dueOn }, language, t) {
  const count = Math.abs(daysLeft);

  if (status === 'late') {
    return count === 1
      ? t('Sua confissão mensal está atrasada há 1 dia.')
      : t('Sua confissão mensal está atrasada há {count} dias.', { count });
  }

  if (status === 'today') {
    return t('Hoje completa um mês da sua última confissão.');
  }

  const date = formatDate(dueOn, language);
  return count === 1
    ? t('Sua próxima confissão é até {date}, daqui a 1 dia.', { date })
    : t('Sua próxima confissão é até {date}, daqui a {count} dias.', { date, count });
}

/**
 * First day of the monthly event in the calendar. Calendars skip the months that do not have
 * the chosen day, so it never falls after the 28th.
 */
function getCalendarStart(dueOn, today) {
  let start = dueOn && dueOn > today ? dueOn : addDays(today, 1);

  if (splitKey(start)[2] > 28) {
    const onThe28th = `${start.slice(0, 8)}28`;
    start = onThe28th > today ? onThe28th : `${addOneMonth(onThe28th).slice(0, 8)}01`;
  }

  return start;
}

const EVENT_TITLE = 'Confissão mensal';
const EVENT_DETAILS = 'Lembrete do Santificai-vos: faça o exame de consciência e procure a confissão.';
/** Commas and semicolons have a meaning of their own in calendar files. */
const escapeText = (text) => text.replace(/[\\,;]/g, '\\$&');
const compact = (key) => key.replace(/-/g, '');

function buildGoogleCalendarUrl(start, t) {
  const params = {
    action: 'TEMPLATE',
    text: t(EVENT_TITLE),
    details: t(EVENT_DETAILS),
    dates: `${compact(start)}/${compact(addDays(start, 1))}`,
    recur: 'RRULE:FREQ=MONTHLY',
  };
  const query = Object.entries(params)
    .map(([name, value]) => `${name}=${encodeURIComponent(value)}`)
    .join('&');

  return `https://calendar.google.com/calendar/render?${query}`;
}

function buildCalendarFile(start, now, t) {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Santificai-vos//Confissao//PT-BR',
    'BEGIN:VEVENT',
    // Fixed, so that importing the file again replaces the event instead of repeating it.
    'UID:confissao-mensal@daily-prayers',
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(start)}`,
    `DTEND;VALUE=DATE:${compact(addDays(start, 1))}`,
    'RRULE:FREQ=MONTHLY',
    `SUMMARY:${escapeText(t(EVENT_TITLE))}`,
    `DESCRIPTION:${escapeText(t(EVENT_DETAILS))}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(t(EVENT_TITLE))}`,
    'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

module.exports = {
  toDateKey,
  parseDate,
  maskDate,
  addOneMonth,
  getReminder,
  describeReminder,
  getCalendarStart,
  buildGoogleCalendarUrl,
  buildCalendarFile,
};
