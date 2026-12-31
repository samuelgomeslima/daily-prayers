const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { loadTs } = require('./load-ts');

const { NOVENAS } = loadTs('constants/novenas.ts');
const {
  describeNovena, fromRow, isCustomNovena, maskMonthDay, novenaDayOn, parseMonthDay, sortByStart, toRow,
} = loadTs('utils/novena-reminders.ts');

const find = (id) => NOVENAS.find((novena) => novena.id === id);
const t = (text, values = {}) => text.replace(/\{(\w+)\}/g, (_match, name) => values[name]);

describe('novena reminders', () => {
  it('counts the days from the eve to the last one', () => {
    const carmel = find('our-lady-of-mount-carmel');
    const days = ['07-05', '07-06', '07-07', '07-15', '07-16'];
    assert.deepEqual(days.map((day) => novenaDayOn(carmel, `2027-${day}`)), [null, 0, 1, 9, null]);
    // Pentecost is on May 16 in 2027 and on June 4 in 2028.
    assert.equal(novenaDayOn(find('holy-spirit'), '2027-05-07'), 1);
    assert.equal(novenaDayOn(find('holy-spirit'), '2028-05-26'), 1);
  });

  it('follows a novena that ends in the next year', () => {
    const feast = { month: 1, day: 3 };
    assert.equal(novenaDayOn({ feast }, '2026-12-25'), 1);
    assert.equal(novenaDayOn({ feast }, '2027-01-02'), 9);
  });

  it('describes when each one is', () => {
    const joseph = find('saint-joseph');
    const say = (day) => describeNovena(joseph, day, 'pt-BR', t);
    assert.equal(say('2026-12-31'), 'De qua., 10 de março a qui., 18 de março');
    assert.equal(say('2027-03-09'), 'Começa amanhã, qua., 10 de março');
    assert.equal(say('2027-03-12'), 'Hoje é o dia 3 de 9');
  });

  it('puts the next one first', () => {
    assert.equal(sortByStart(NOVENAS, '2026-12-31')[0].id, 'saint-joseph');
    assert.equal(sortByStart(NOVENAS, '2027-03-19').at(-1).id, 'saint-joseph');
  });

  it('reads the day of a feast', () => {
    assert.deepEqual(parseMonthDay('22/05', 'pt-BR'), { month: 5, day: 22 });
    assert.deepEqual(parseMonthDay('05/22', 'en-US'), { month: 5, day: 22 });
    assert.deepEqual(parseMonthDay('29/02', 'it-IT'), { month: 2, day: 29 });
    for (const text of ['', '22', '31/04', '30/02', '00/05', '05/00', '22/13']) {
      assert.equal(parseMonthDay(text, 'pt-BR'), null, text);
    }
    assert.equal(maskMonthDay('2205'), '22/05');
  });

  it('keeps each novena through the database', () => {
    for (const novena of NOVENAS) {
      assert.deepEqual(fromRow(toRow(novena)), novena);
      assert.equal(isCustomNovena(novena), false);
    }
    assert.equal(isCustomNovena({ id: 'custom-1' }), true);
  });
});
