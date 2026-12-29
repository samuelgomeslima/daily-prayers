const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('module');
const ts = require('typescript');

function load(name) {
  const filename = path.join(__dirname, '..', name);
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const loaded = new Module(filename);
  loaded._compile(outputText, filename);
  return loaded.exports;
}

const { loadTs } = require('./load-ts');

const plan = loadTs('utils/life-plan.ts');
const { translatorFor } = loadTs('utils/i18n.ts');
const sync = load('devotion-sync.ts');

const daily = { frequency: 'daily', weekdays: [] };
const weekly = { frequency: 'weekly', weekdays: [] };
const monthly = { frequency: 'monthly', weekdays: [] };
const sunday = { frequency: 'weekly', weekdays: [0] };

describe('life plan schedule', () => {
  it('describes the schedule in each language', () => {
    const describeIn = (language, practice) =>
      plan.describeSchedule(practice, language, translatorFor(language));
    const practice = { frequency: 'weekly', weekdays: [1, 3] };
    assert.match(describeIn('pt-BR', practice), /seg\., qua\./);
    assert.match(describeIn('en-US', practice), /Mon, Wed/);
    assert.match(describeIn('it-IT', practice), /lun, mer/);
    assert.equal(describeIn('en-US', daily), 'Every day');
    assert.equal(describeIn('it-IT', monthly), 'Una volta al mese');
  });

  it('knows which practices are due on a day', () => {
    // 2026-12-27 is a Sunday.
    assert.equal(plan.isDueOn(sunday, '2026-12-27'), true);
    assert.equal(plan.isDueOn(sunday, '2026-12-28'), false);
    assert.equal(plan.isDueOn(daily, '2026-12-28'), true);
    assert.equal(plan.isDueOn(weekly, '2026-12-28'), true);
  });

  it('uses the whole week or month for flexible practices', () => {
    assert.deepEqual(plan.periodOf(daily, '2026-12-28'), ['2026-12-28', '2026-12-28']);
    assert.deepEqual(plan.periodOf(sunday, '2026-12-27'), ['2026-12-27', '2026-12-27']);
    assert.deepEqual(plan.periodOf(weekly, '2026-12-30'), ['2026-12-27', '2027-01-02']);
    assert.deepEqual(plan.periodOf(monthly, '2028-02-10'), ['2028-02-01', '2028-02-29']);
    assert.deepEqual(
      plan.marksInPeriod(weekly, '2026-12-30', ['2027-01-01', '2026-12-26', '2026-12-27']),
      ['2026-12-27', '2027-01-01'],
    );
  });

  it('lays out a month from Sunday to Saturday', () => {
    const weeks = plan.monthWeeks(2026, 11);
    assert.deepEqual(weeks[0], [null, null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']);
    assert.equal(weeks.at(-1)[4], '2026-12-31');
    assert.equal(weeks.at(-1)[6], null);
  });

  it('reads the ways people write a time', () => {
    const cases = {
      7: '07:00', '7h': '07:00', 730: '07:30', 1930: '19:30', '7:30': '07:30', '19h30': '19:30',
      '24:00': null, '7:60': null, manhã: null, '': null,
    };
    for (const [text, expected] of Object.entries(cases)) {
      assert.equal(plan.parseTime(text), expected, text);
    }
  });
});

const mass = (id, day, remove = false) => ({
  id, table: 'mass_attendances', row: { attended_on: day }, remove,
});
const practice = (id, practiceId, remove = false) => ({
  id, table: 'life_plan_practices', row: { id: practiceId, title: 'Terço', created_at: 'x' }, remove,
});
const mark = (id, practiceId, day) => ({
  id, table: 'life_plan_marks', row: { practice_id: practiceId, done_on: day }, remove: false,
});

/** Answers each write with the error returned by `respond`, and records what was asked. */
function fakeSupabase(respond) {
  const calls = [];
  return {
    calls,
    from: (table) => ({
      upsert: async (rows) => {
        calls.push(['save', table, rows]);
        return { error: respond('save', table, rows) ?? null };
      },
      delete: () => {
        const filters = {};
        const query = {
          eq: (column, value) => ((filters[column] = value), query),
          then: (resolve) => {
            calls.push(['delete', table, filters]);
            resolve({ error: respond('delete', table, filters) ?? null });
          },
        };
        return query;
      },
    }),
  };
}

describe('devotion sync', () => {
  it('shows waiting changes over the saved rows', () => {
    let data = sync.settleChanges(sync.emptyData(), [mass('1', '2026-12-20')]);
    data = sync.addChanges(data, [mass('2', '2026-12-20', true), mass('3', '2026-12-27')]);
    assert.deepEqual(Object.keys(sync.currentRows(data).mass_attendances), ['2026-12-27']);
  });

  it('keeps a change made again while the first one was being sent', () => {
    const first = mass('1', '2026-12-27');
    let data = sync.addChanges(sync.emptyData(), [first]);
    data = sync.addChanges(data, [mass('2', '2026-12-27', true)]);
    data = sync.settleChanges(data, [first]);
    assert.equal(Object.values(data.pending)[0].id, '2');
    assert.deepEqual(sync.currentRows(data).mass_attendances, {});
  });

  it('forgets the waiting marks of a removed practice', () => {
    const data = sync.addChanges(sync.emptyData(), [
      mark('1', 'a', '2026-12-27'), mark('2', 'b', '2026-12-27'), practice('3', 'a', true),
    ]);
    assert.deepEqual(Object.values(data.pending).map(({ id }) => id), ['2', '3']);
  });

  it('sends practices before their marks, for the given person', async () => {
    const supabase = fakeSupabase(() => null);
    const changes = [mark('1', 'a', '2026-12-27'), practice('2', 'a'), mass('3', '2026-12-20', true)];
    const result = await sync.sendChanges(supabase, 'me', changes);
    assert.equal(result.error, null);
    assert.equal(result.sent.length, 3);
    assert.deepEqual(supabase.calls, [
      ['save', 'life_plan_practices', [{ id: 'a', title: 'Terço', user_id: 'me' }]],
      ['save', 'life_plan_marks', [{ practice_id: 'a', done_on: '2026-12-27', user_id: 'me' }]],
      ['delete', 'mass_attendances', { user_id: 'me', attended_on: '2026-12-20' }],
    ]);
  });

  it('drops only the row the database refuses', async () => {
    const supabase = fakeSupabase((_, table, rows) =>
      table === 'life_plan_marks' && rows.some((row) => row.practice_id === 'gone')
        ? { code: '23503' } : null);
    const result = await sync.sendChanges(supabase, 'me', [
      mark('1', 'gone', '2026-12-27'), mark('2', 'a', '2026-12-27'),
    ]);
    assert.deepEqual(result.sent.map(({ id }) => id), ['2']);
    assert.deepEqual(result.rejected.map(({ id }) => id), ['1']);
    assert.equal(result.error, null);
  });

  it('keeps everything waiting when offline or signed out', async () => {
    for (const error of [{ code: '', message: 'Failed to fetch' }, { code: '42501' }]) {
      const result = await sync.sendChanges(fakeSupabase(() => error), 'me', [mass('1', '2026-12-27')]);
      assert.deepEqual([result.sent, result.rejected, result.error], [[], [], error]);
    }
  });
});
