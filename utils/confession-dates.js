// Dates are "YYYY-MM-DD" strings in the person's own calendar, never instants, so that a
// confession does not change day because of the time zone.

const pad = (value) => String(value).padStart(2, '0');

function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function splitKey(key) {
  return key.split('-').map(Number);
}

/** Reads "DD/MM/AAAA". Returns null for impossible or future dates. */
function parseBrazilianDate(text, today) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());

  if (!match) {
    return null;
  }

  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  const isReal =
    year >= 1900 &&
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  const key = `${match[3]}-${match[2]}-${match[1]}`;

  return isReal && key <= today ? key : null;
}

function formatBrazilianDate(key) {
  const [year, month, day] = key.split('-');
  return `${day}/${month}/${year}`;
}

/** Adds the slashes while the person types only digits. */
function maskBrazilianDate(text) {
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

function describeReminder({ status, daysLeft, dueOn }) {
  const days = Math.abs(daysLeft);
  const dayLabel = days === 1 ? '1 dia' : `${days} dias`;

  if (status === 'late') {
    return `Sua confissão mensal está atrasada há ${dayLabel}.`;
  }

  if (status === 'today') {
    return 'Hoje completa um mês da sua última confissão.';
  }

  return `Sua próxima confissão é até ${formatBrazilianDate(dueOn)}, daqui a ${dayLabel}.`;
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
const compact = (key) => key.replace(/-/g, '');

function buildGoogleCalendarUrl(start) {
  const params = {
    action: 'TEMPLATE',
    text: EVENT_TITLE,
    details: EVENT_DETAILS,
    dates: `${compact(start)}/${compact(addDays(start, 1))}`,
    recur: 'RRULE:FREQ=MONTHLY',
  };
  const query = Object.entries(params)
    .map(([name, value]) => `${name}=${encodeURIComponent(value)}`)
    .join('&');

  return `https://calendar.google.com/calendar/render?${query}`;
}

function buildCalendarFile(start, now) {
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
    `SUMMARY:${EVENT_TITLE}`,
    'DESCRIPTION:Faça o exame de consciência e procure a confissão.',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${EVENT_TITLE}`,
    'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

module.exports = {
  toDateKey,
  parseBrazilianDate,
  formatBrazilianDate,
  maskBrazilianDate,
  addOneMonth,
  getReminder,
  describeReminder,
  getCalendarStart,
  buildGoogleCalendarUrl,
  buildCalendarFile,
};
