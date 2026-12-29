const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('module');
const ts = require('typescript');

const filename = path.join(__dirname, '..', 'month-review.ts');
const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const loaded = new Module(filename);
loaded._compile(outputText, filename);
const { buildMonthFacts, hasRecords, reviewMonths } = loaded.exports;

const names = {
  prayer: (id) => ({ credo: 'Credo', angelus: 'Angelus' })[id],
  chaplet: (id) => (id === 'mercy' ? 'Terço da Misericórdia' : 'Terço'),
};
const empty = { prayersByDay: {}, practices: [], marksByPractice: {}, massDays: [], rosaries: [] };

describe('reviewMonths', () => {
  it('gives this month and the one before, also across the year', () => {
    assert.deepEqual(reviewMonths('2026-12-29'), ['2026-12', '2026-11']);
    assert.deepEqual(reviewMonths('2027-01-03'), ['2027-01', '2026-12']);
  });
});

describe('buildMonthFacts', () => {
  const facts = buildMonthFacts(
    '2026-12',
    '2026-12-29',
    {
      prayersByDay: {
        '2026-11-30': ['credo'],
        '2026-12-01': ['credo', 'angelus'],
        '2026-12-02': ['credo', 'unknown'],
        '2026-12-03': [],
      },
      practices: [
        { id: 'a', category: 'prayer', tracker: null },
        { id: 'b', category: 'reading', tracker: null },
        { id: 'c', category: 'sacrament', tracker: 'confession' },
      ],
      marksByPractice: {
        a: ['2026-12-02', '2026-12-05', '2026-11-05'],
        b: ['2026-12-10'],
        c: ['2026-12-11'],
      },
      // The 6th is a Sunday and the 30th has not come yet.
      massDays: ['2026-11-29', '2026-12-06', '2026-12-08', '2026-12-30'],
      rosaries: [
        { day: '2026-12-01', chapletId: 'manual', quantity: 1 },
        { day: '2026-12-07', chapletId: 'rosary-joyful', quantity: 4 },
        { day: '2026-12-07', chapletId: 'mercy', quantity: 1 },
        { day: '2026-11-07', chapletId: 'mercy', quantity: 1 },
      ],
    },
    names,
  );

  it('counts prayers, rosaries and Masses of that month only', () => {
    assert.equal(facts.prayers, 6);
    assert.equal(facts.rosaries, 6);
    assert.equal(facts.masses, 2);
    assert.equal(facts.sundayMasses, 1);
    assert.equal(facts.isOver, false);
  });

  it('counts a day once, and leaves readings and confessions out', () => {
    // 1, 2, 5 and 7 of December.
    assert.equal(facts.prayerDays, 4);
  });

  it('names what the app knows, the most common first', () => {
    assert.deepEqual(facts.topPrayers, [
      { name: 'Credo', count: 2 },
      { name: 'Angelus', count: 1 },
    ]);
    assert.deepEqual(facts.rosaryKinds, [
      { name: 'Terço', count: 5 },
      { name: 'Terço da Misericórdia', count: 1 },
    ]);
  });

  it('knows when there is nothing to tell', () => {
    assert.equal(hasRecords(facts), true);
    assert.equal(hasRecords(buildMonthFacts('2026-11', '2026-12-29', empty, names)), false);
  });
});
