const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { loadTs } = require('./load-ts');

const { NOVENAS, novenaMark, readNovenaMark } = loadTs('constants/novenas.ts');
const { novenaPrayers } = loadTs('constants/novena-prayers/index.ts');
const { findPrayer } = loadTs('constants/prayers.ts');
const { nextNovenaDates, novenaDates, novenaDay } = loadTs('utils/novena-dates.ts');

const find = (id) => NOVENAS.find((novena) => novena.id === id);

describe('dates of the novenas', () => {
  it('starts nine days before the feast and ends on the eve', () => {
    assert.deepEqual(novenaDates(find('christmas'), 2026), {
      start: '2026-12-16', end: '2026-12-24', feast: '2026-12-25',
    });
    // Pentecost in 2027 is on May 16, and the novena starts on the Friday after the Ascension.
    assert.deepEqual(novenaDates(find('holy-spirit'), 2027), {
      start: '2027-05-07', end: '2027-05-15', feast: '2027-05-16',
    });
    assert.equal(novenaDates(find('sacred-heart'), 2027).feast, '2027-06-04');
    assert.equal(novenaDates(find('our-lady-of-mount-carmel'), 2027).start, '2027-07-07');
  });

  it('keeps the novena under way until its last day', () => {
    assert.equal(nextNovenaDates(find('christmas'), '2026-12-24').feast, '2026-12-25');
    assert.equal(nextNovenaDates(find('christmas'), '2026-12-25').feast, '2027-12-25');
  });
});

describe('day of the novena', () => {
  const christmas = find('christmas');

  const read = (days) => (day) => days[day];

  it('follows the calendar until somebody starts to pray', () => {
    assert.equal(novenaDay(christmas, read({}), '2026-12-16'), 1);
    assert.equal(novenaDay(christmas, read({}), '2026-12-24'), 9);
    assert.equal(novenaDay(christmas, read({}), '2026-08-01'), 1);
  });

  it('goes on from the day that was read', () => {
    // Joined late, on the fifth day of the calendar.
    assert.equal(novenaDay(christmas, read({ '2026-12-20': 5 }), '2026-12-20'), 5);
    assert.equal(novenaDay(christmas, read({ '2026-12-20': 5 }), '2026-12-21'), 6);
    // Prayed on its own dates.
    assert.equal(novenaDay(christmas, read({ '2026-08-01': 1 }), '2026-08-02'), 2);
    assert.equal(novenaDay(christmas, read({ '2026-08-01': 1 }), '2026-08-03'), 1);
  });

  it('starts again after nine days', () => {
    assert.equal(novenaDay(christmas, read({ '2026-08-09': 9 }), '2026-08-10'), 1);
  });
});

describe('words of the novenas', () => {
  const shape = (parts) => parts.map(({ prayer }) => prayer ?? 'text');

  for (const { id } of NOVENAS) {
    it(`has the same prayers in every language: ${id}`, () => {
      const source = novenaPrayers(id, 'pt-BR');

      for (const language of ['pt-BR', 'en-US', 'it-IT']) {
        const { source: origin, before, days, after } = novenaPrayers(id, language);
        assert.ok(origin);
        assert.deepEqual(shape(before), shape(source.before));
        assert.deepEqual(shape(after), shape(source.after));
        assert.equal(days?.length, source.days ? 9 : undefined);

        for (const { text, prayer } of [...before, ...(days ?? []), ...after]) {
          assert.ok(text ?? findPrayer(prayer, language), `${language}: ${prayer}`);
          assert.ok(!text?.includes('undefined'));
        }
      }
    });
  }

  it('finds the novena of a mark', () => {
    assert.deepEqual(readNovenaMark(novenaMark('christmas', 5)), { novena: find('christmas'), day: 5 });
    assert.equal(readNovenaMark('credo'), undefined);
  });
});
