const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { describeOptions, readItems, readRecord, recentDays } = require('../record');

const originalFetch = global.fetch;
afterEach(() => {
  global.fetch = originalFetch;
});

describe('describeOptions', () => {
  it('numbers the options under their groups', () => {
    const options = [
      { title: 'Oração\nda manhã', group: 'plan' },
      { title: 'Santo Terço', group: 'app' },
      { title: 'Santa Missa', group: 'app' },
    ];
    assert.equal(
      describeOptions(options),
      'Plano de vida:\n1. Oração da manhã\nNo app:\n2. Santo Terço\n3. Santa Missa',
    );
  });

  it('tells when each practice of the plan is done', () => {
    const plan = (frequency, weekdays) => ({ title: 'A', group: 'plan', frequency, weekdays });
    assert.equal(
      describeOptions([plan('daily', []), plan('weekly', [0, 3]), plan('weekly', []), plan('monthly', [])]),
      'Plano de vida:\n1. A (todo dia)\n2. A (domingo, quarta)\n3. A (uma vez por semana)\n4. A (uma vez por mês)',
    );
  });

  it('refuses what is not a list of options, or is too long', () => {
    const option = { title: 'a'.repeat(120), group: 'app' };
    for (const options of [undefined, [], [null], [{ title: 'A' }], [{ title: 'A', group: 'constructor' }], Array(100).fill(option)]) {
      assert.equal(describeOptions(options), null);
    }
  });
});

describe('recentDays', () => {
  it('goes back over the turn of the year', () => {
    const days = recentDays('2027-01-01');
    assert.equal(days.length, 15);
    assert.deepEqual(days.slice(0, 2), [
      { day: '2027-01-01', weekday: 'sexta' },
      { day: '2026-12-31', weekday: 'quinta' },
    ]);
  });

  it('refuses what is not a day', () => {
    assert.equal(recentDays('hoje'), null);
    assert.equal(recentDays('2026-13-45'), null);
  });
});

describe('readItems', () => {
  const days = recentDays('2026-12-31');

  it('keeps one item for each day and limits the times', () => {
    const { items, hasUnknown } = readItems(
      [
        { ref: 1, day: '2026-12-31', times: 1 },
        { ref: 1, day: '2026-12-31', times: 99 },
        { ref: 1, day: '2026-12-30', times: 0 },
      ],
      1,
      days,
    );
    assert.deepEqual(items, [
      { ref: 1, day: '2026-12-31', times: 10 },
      { ref: 1, day: '2026-12-30', times: 1 },
    ]);
    assert.equal(hasUnknown, false);
  });

  it('leaves out other days and options, and tells it', () => {
    const { items, hasUnknown } = readItems(
      [
        { ref: 2, day: '2026-12-31', times: 1 },
        { ref: 1, day: '2027-01-01', times: 1 },
      ],
      1,
      days,
    );
    assert.deepEqual(items, []);
    assert.equal(hasUnknown, true);
  });
});

describe('readRecord', () => {
  it('sends the list, the days and the request', async () => {
    let sent;
    global.fetch = async (_url, { body }) => {
      sent = JSON.parse(body).messages[1].content;
      const content = '{"items":[{"ref":1,"day":"2026-12-30","times":1}],"not_understood":false}';
      return Response.json({ choices: [{ message: { content } }] });
    };
    const answer = await readRecord(
      { text: 'rezei o terço ontem', list: 'No app:\n1. Santo Terço', optionCount: 1, days: recentDays('2026-12-31') },
      { apiKey: 'key', model: 'model' },
    );
    assert.deepEqual(answer, { items: [{ ref: 1, day: '2026-12-30', times: 1 }], notUnderstood: false });
    assert.match(sent, /1\. Santo Terço\n\nDias:\n2026-12-31 \(quinta; hoje\)\n2026-12-30 \(quarta; ontem\)\n2026-12-29 \(terça\)/);
    assert.match(sent, /Pedido:\nrezei o terço ontem$/);
  });
});
