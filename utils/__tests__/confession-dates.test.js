const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { loadTs } = require('./load-ts');
const dates = require('../confession-dates');

const { translatorFor } = loadTs('utils/i18n.ts');
const t = translatorFor('pt-BR');

describe('confession dates', () => {
  it('reads real past dates and refuses the others', () => {
    const today = '2026-12-28';
    assert.equal(dates.parseDate('28/12/2026', today, 'pt-BR'), today);
    assert.equal(dates.parseDate('29/02/2024', today, 'pt-BR'), '2024-02-29');
    for (const text of ['29/12/2026', '29/02/2026', '31/04/2026', '1/1/2026', '00/01/2026', '']) {
      assert.equal(dates.parseDate(text, today, 'pt-BR'), null, text);
    }
  });

  it('reads the month first in English', () => {
    const today = '2026-12-28';
    assert.equal(dates.parseDate('12/28/2026', today, 'en-US'), today);
    assert.equal(dates.parseDate('28/12/2026', today, 'en-US'), null);
    assert.equal(dates.parseDate('03/02/2026', today, 'en-US'), '2026-03-02');
    assert.equal(dates.parseDate('03/02/2026', today, 'it-IT'), '2026-02-03');
  });

  it('tells about the next confession in each language', () => {
    const reminder = dates.getReminder('2026-11-28', '2026-12-25');
    assert.equal(
      dates.describeReminder(reminder, 'en-US', translatorFor('en-US')),
      'Your next confession is due by 12/28/2026, 3 days from now.',
    );
    assert.equal(
      dates.describeReminder(reminder, 'it-IT', translatorFor('it-IT')),
      'La tua prossima confessione è entro il 28/12/2026, tra 3 giorni.',
    );
  });

  it('adds the slashes while typing', () => {
    assert.equal(dates.maskDate('2'), '2');
    assert.equal(dates.maskDate('2812'), '28/12');
    assert.equal(dates.maskDate('28/12/20269'), '28/12/2026');
  });

  it('keeps the next month valid', () => {
    assert.equal(dates.addOneMonth('2026-01-31'), '2026-02-28');
    assert.equal(dates.addOneMonth('2028-01-31'), '2028-02-29');
    assert.equal(dates.addOneMonth('2026-12-15'), '2027-01-15');
  });

  it('tells when the monthly confession is near or late', () => {
    const status = (today) => dates.getReminder('2026-11-28', today)?.status;
    assert.equal(dates.getReminder(null, '2026-12-28'), null);
    assert.equal(status('2026-12-24'), 'ok');
    assert.equal(status('2026-12-25'), 'soon');
    assert.equal(status('2026-12-28'), 'today');
    assert.equal(status('2026-12-29'), 'late');
    assert.equal(
      dates.describeReminder(dates.getReminder('2026-11-28', '2026-12-29'), 'pt-BR', t),
      'Sua confissão mensal está atrasada há 1 dia.',
    );
  });

  it('starts the calendar event in the future and on a day every month has', () => {
    assert.equal(dates.getCalendarStart('2027-01-15', '2026-12-28'), '2027-01-15');
    assert.equal(dates.getCalendarStart('2026-10-01', '2026-12-10'), '2026-12-11');
    assert.equal(dates.getCalendarStart(null, '2026-12-28'), '2027-01-01');
    assert.equal(dates.getCalendarStart('2027-01-31', '2026-12-31'), '2027-01-28');
  });

  it('builds monthly events', () => {
    const url = new URL(dates.buildGoogleCalendarUrl('2026-12-31', t));
    assert.equal(url.searchParams.get('dates'), '20261231/20270101');
    assert.equal(url.searchParams.get('recur'), 'RRULE:FREQ=MONTHLY');

    const file = dates.buildCalendarFile('2027-01-15', new Date('2026-12-28T12:00:00.000Z'), t);
    assert.match(file, /DTSTAMP:20261228T120000Z\r\n/);
    assert.match(file, /DTSTART;VALUE=DATE:20270115\r\nDTEND;VALUE=DATE:20270116\r\nRRULE:FREQ=MONTHLY\r\n/);
  });
});
