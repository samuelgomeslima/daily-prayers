const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { loadTs } = require('./load-ts');

const { planRecords, recordOptions } = loadTs('utils/record-request.ts');
const { prayersIn } = loadTs('constants/prayers.ts');

const today = '2026-12-31'; // Thursday
const now = new Date(2026, 11, 31, 20);

const practice = (id, title, values = {}) => ({
  id: `00000000-0000-4000-8000-00000000000${id}`,
  title,
  description: '',
  category: 'prayer',
  frequency: 'daily',
  weekdays: [],
  time_of_day: null,
  tracker: null,
  created_at: `2026-12-01T00:00:0${id}Z`,
  ...values,
});

const morning = practice(1, 'Oração da manhã');
const rosary = practice(2, 'Terço');
const monday = practice(3, 'Leitura da Bíblia', { frequency: 'weekly', weekdays: [1] });
const mass = practice(4, 'Missa dominical', { frequency: 'weekly', weekdays: [0], tracker: 'mass' });

const noMarks = { marksByPractice: {}, massDays: [], confessionDays: [], prayersByDay: {} };

/** Records items given by title, as [title, day, times]. */
function run(practices, items, marks = {}, language = 'pt-BR') {
  const options = recordOptions(practices, prayersIn(language), language);
  let next = 0;
  return planRecords(
    items.map(([title, day = today, times = 1]) => {
      const ref = options.findIndex((option) => option.title === title) + 1;
      assert.ok(ref > 0, title);
      return { ref, day, times };
    }),
    options,
    { ...noMarks, practices, ...marks },
    now,
    () => `new-${(next += 1)}`,
  );
}

describe('recordOptions', () => {
  it('suggests only what is not in the plan nor counted by the app', () => {
    for (const language of ['pt-BR', 'en-US', 'it-IT']) {
      const options = recordOptions([morning], prayersIn(language), language);
      const suggested = options.filter(({ group }) => group === 'suggestion').map(({ title }) => title);
      assert.ok(!suggested.includes(language === 'en-US' ? 'Morning prayer' : 'Oração da manhã'));
      assert.ok(suggested.length >= 5);
      const titles = options.map(({ title }) => title.toLowerCase());
      assert.equal(new Set(titles).size, titles.length);
    }
  });
});

describe('planRecords', () => {
  it('marks a practice once', () => {
    const [first, again] = run([morning], [['Oração da manhã'], ['Oração da manhã']]);
    assert.equal(first.status, 'saved');
    assert.deepEqual(first.actions, [{ kind: 'practice', practice: morning, day: today }]);
    assert.equal(again.status, 'already');
    const [done] = run([morning], [['Oração da manhã']], { marksByPractice: { [morning.id]: [today] } });
    assert.deepEqual([done.status, done.actions], ['already', []]);
  });

  it('counts a chaplet through the practice that waits for it, and the others apart', () => {
    const [{ actions, times }] = run([rosary], [['Santo Terço', today, 2]]);
    assert.equal(times, 2);
    assert.deepEqual(actions[0], { kind: 'practice', practice: rosary, day: today, chapletId: 'rosary' });
    assert.deepEqual(actions[1], {
      kind: 'chaplet',
      row: { id: 'new-1', chaplet_id: 'rosary', quantity: 1, prayed_at: now.toISOString() },
    });
  });

  it('tells when the chaplet of the plan was already marked', () => {
    const marks = { marksByPractice: { [rosary.id]: [today] } };
    const [extra] = run([rosary], [['Terço']], marks);
    assert.equal(extra.isExtra, true);
    assert.equal(extra.actions[0].kind, 'chaplet');
    assert.equal(run([rosary], [['Terço']])[0].isExtra, false);
    assert.equal(run([], [['Santo Terço']])[0].isExtra, false);
  });

  it('keeps the day of a chaplet of the past, and the four of a full Rosary', () => {
    const [{ actions }] = run([], [['Santo Rosário', '2026-12-29']]);
    assert.equal(actions[0].row.quantity, 4);
    assert.equal(actions[0].row.prayed_at, new Date(2026, 11, 29, 12).toISOString());
  });

  it('does not mark a practice in a day that is not its own', () => {
    const [notDue, due] = run([monday], [['Leitura da Bíblia'], ['Leitura da Bíblia', '2026-12-28']]);
    assert.deepEqual([notDue.status, notDue.actions], ['notDue', []]);
    assert.equal(due.status, 'saved');
  });

  it('writes the Mass in its calendar on any day, once', () => {
    const results = run([mass], [['Missa dominical'], ['Santa Missa'], ['Confissão', '2026-12-30']], {
      confessionDays: ['2026-12-30'],
    });
    assert.deepEqual(results.map(({ status }) => status), ['saved', 'already', 'already']);
    assert.deepEqual(results[0].actions, [{ kind: 'mass', day: today }]);
  });

  it('marks a prayer of the app, and offers to add a practice that is missing', () => {
    const [prayer, missing] = run([], [['Magnificat'], ['Oração da manhã']]);
    assert.deepEqual(prayer.actions, [{ kind: 'prayer', day: today, prayerId: 'magnificat' }]);
    assert.deepEqual([missing.status, missing.actions], ['missing', []]);
    assert.equal(missing.values.title, 'Oração da manhã');
  });
});
