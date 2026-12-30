const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const path = require('node:path');

const { loadTs } = require('../../../../utils/__tests__/load-ts');
const { CHAPLET_IDS, chapletOfTitle, planRecord } = require('../siri');

const app = loadTs('utils/rosary-counters.ts');
const lifePlan = loadTs('utils/life-plan.ts');
const { ROSARY_COUNTERS } = loadTs('constants/rosary-sequences.ts');

// The Azure package is installed only in the api folder, which the tests do not need.
const load = Module._load;
Module._load = (name, ...rest) =>
  name === '@azure/functions' ? { app: { http() {} } } : load(name, ...rest);
const { handleSiri } = require(path.join('..', '..', 'functions', 'siri'));
Module._load = load;

let nextId = 0;
const practice = (title, values = {}) => ({
  id: `10000000-0000-4000-8000-${String((nextId += 1)).padStart(12, '0')}`,
  title,
  frequency: 'daily',
  weekdays: [],
  time_of_day: null,
  tracker: null,
  created_at: '2026-12-01T10:00:00Z',
  ...values,
});
// A Wednesday.
const today = '2026-12-30';
const planOf = (practices, values = {}) => ({
  today,
  practices,
  marks: [],
  mass: [],
  confession: [],
  ...values,
});

describe('the rules that repeat those of the app', () => {
  it('knows every chaplet that the app counts', () => {
    assert.deepEqual([...CHAPLET_IDS].sort(), ROSARY_COUNTERS.map(({ id }) => id).sort());
  });

  it('understands the titles in the same way', () => {
    for (const title of [
      'Terço', 'Terço do Rosário', 'TERCO DA MISERICORDIA', 'Terço de São José', 'Santo Rosário',
      'Terço do Imaculado Coração de Maria', 'Terço Bizantino', 'Terço Missionário', 'Santo Rosario',
      'Obra de misericórdia', 'Rezar na terça', 'Full Rosary', 'Family rosary', 'Rosario completo',
      'Chaplet of Saint Joseph', 'Coroncina di San Giuseppe', 'Oração da manhã',
    ]) {
      const expected = app.chapletOfPractice(title);
      assert.equal(chapletOfTitle(title), expected === 'today' ? app.DAILY_CHAPLET : expected, title);
    }
  });

  it('finds the same practices due and done, in any schedule and day', () => {
    for (const schedule of [
      { frequency: 'daily' },
      { frequency: 'weekly' },
      { frequency: 'weekly', weekdays: [0, 3] },
      { frequency: 'monthly' },
    ]) {
      const item = practice('Meditação', schedule);

      for (let offset = 0; offset < 40; offset += 1) {
        const day = lifePlan.addDays('2026-12-20', offset);

        for (let ago = 0; ago < 32; ago += 1) {
          const done = lifePlan.addDays(day, -ago);
          const { reason } = planRecord(
            { practice: item.id },
            planOf([item], { today: day, marks: [{ practice_id: item.id, done_on: done }] }),
          );
          const expected = !lifePlan.isDueOn(item, day)
            ? 'notToday'
            : lifePlan.marksInPeriod(item, day, [done]).length > 0
              ? 'done'
              : undefined;
          assert.equal(reason, expected, `${JSON.stringify(schedule)} ${day} ${done}`);
        }
      }
    }
  });

  it('gives the chaplet of a practice the same id and quantity as the app', () => {
    const item = practice('Santo Rosário');
    const { record } = planRecord({ practice: item.id }, planOf([item]));
    const row = app.planChaplet(item, today, new Date());
    assert.equal(record.p_completion_id, row.id);
    assert.equal(record.p_chaplet_id, row.chaplet_id);
    assert.equal(record.p_quantity, row.quantity);
  });
});

describe('planRecord', () => {
  it('marks the practice that waits for the chaplet, and only then counts it apart', () => {
    const early = practice('Terço da manhã', { time_of_day: '07:00' });
    const late = practice('Terço', { time_of_day: '19:00' });
    const practices = [late, practice('Terço da Misericórdia'), early];
    const mark = ({ id }) => ({ practice_id: id, done_on: today });
    const idWith = (marks) =>
      planRecord({ chaplet: 'rosary' }, planOf(practices, { marks })).record.p_practice_id;

    assert.equal(idWith([]), early.id);
    assert.equal(idWith([mark(early)]), late.id);
    assert.equal(idWith([mark(early), mark(late)]), null);
  });

  it('reads the Mass from its calendar', () => {
    const mass = practice('Missa', { tracker: 'mass' });
    assert.equal(planRecord({ practice: mass.id }, planOf([mass], { mass: [today] })).reason, 'done');
    assert.equal(planRecord({ practice: mass.id }, planOf([mass])).record.p_chaplet_id, null);
  });
});

describe('GET /api/siri', () => {
  const originalFetch = global.fetch;
  const key = 'a'.repeat(64);
  const morning = practice('Oração da manhã');

  afterEach(() => {
    global.fetch = originalFetch;
  });

  const ask = async (query, answers = {}) => {
    const calls = [];
    global.fetch = async (url, { body }) => {
      const name = url.split('/').pop();
      calls.push({ name, body: JSON.parse(body) });
      return name in answers
        ? new Response(JSON.stringify(answers[name]))
        : new Response('{}', { status: 500 });
    };
    const response = await handleSiri(
      { url: `https://example.com/api/siri?${new URLSearchParams(query)}` },
      { error() {} },
    );
    assert.equal(response.headers['Cache-Control'], 'no-store');
    return { text: response.body, calls };
  };

  it('records a practice and says so', async () => {
    const { text, calls } = await ask(
      { key, practice: morning.id },
      { siri_plan: planOf([morning]), siri_record: true },
    );
    assert.equal(text, 'Registrado: Oração da manhã.');
    assert.equal(calls[1].body.p_practice_id, morning.id);
    assert.equal(calls[1].body.p_key, key);
  });

  it('records a chaplet and answers in the language of the link', async () => {
    const answers = { siri_plan: planOf([]), siri_record: true };
    const { text } = await ask({ key, chaplet: 'rosary', lang: 'it-IT' }, answers);
    assert.equal(text, 'Rosario registrato.');
  });

  it('does not say that a repeated chaplet was counted', async () => {
    const answers = { siri_plan: planOf([]), siri_record: false };
    assert.match((await ask({ key, chaplet: 'rosary' }, answers)).text, /Não contei de novo/);
  });

  it('never records with a bad link, an unknown key or a database that fails', async () => {
    for (const query of [{}, { key }, { key: 'x', chaplet: 'rosary' }, { key, chaplet: 'manual' }]) {
      const { text, calls } = await ask(query);
      assert.match(text, /incompleto/);
      assert.equal(calls.length, 0);
    }

    assert.match((await ask({ key, chaplet: 'rosary' }, { siri_plan: null })).text, /não vale mais/);
    assert.match((await ask({ key, chaplet: 'rosary' })).text, /Não consegui registrar/);
  });
});
