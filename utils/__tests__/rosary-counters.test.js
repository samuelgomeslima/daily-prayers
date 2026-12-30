const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { loadTs } = require('./load-ts');

const { chapletOfPractice, countRosaries, planChaplet, practiceFulfilledBy, withChapletChanges } =
  loadTs('utils/rosary-counters.ts');
const { addChanges, currentRows, emptyData, sendChanges } = loadTs('utils/devotion-sync.ts');

const now = new Date(2026, 11, 29, 10);
let nextId = 0;
const prayed = (chaplet_id, date, quantity = 1) => ({
  id: String((nextId += 1)),
  chaplet_id,
  quantity,
  prayed_at: date.toISOString(),
});

describe('countRosaries', () => {
  it('keeps one counter for each kind, with the mysteries together', () => {
    const { all, byCounter } = countRosaries(
      [
        prayed('rosary-joyful', new Date(2026, 11, 29, 8)),
        prayed('rosary-glorious', new Date(2026, 11, 2)),
        prayed('rosary', new Date(2026, 10, 30)),
        prayed('divine-mercy-chaplet', new Date(2026, 11, 29, 0, 1)),
        prayed('manual', new Date(2025, 11, 29)),
      ],
      now,
    );
    assert.deepEqual(byCounter, {
      rosary: { today: 1, thisMonth: 2, total: 3 },
      'divine-mercy-chaplet': { today: 1, thisMonth: 1, total: 1 },
      manual: { today: 0, thisMonth: 0, total: 1 },
    });
    assert.deepEqual(all, { today: 2, thisMonth: 3, total: 5 });
  });

  it('counts a full Rosary once in its counter and as four in the total', () => {
    const { all, byCounter } = countRosaries([prayed('dominican-rosary', now, 4)], now);
    assert.equal(byCounter['dominican-rosary'].total, 1);
    assert.equal(all.total, 4);
  });

  it('does not count twice one that is both saved and waiting', () => {
    const item = prayed('rosary', now);
    assert.equal(countRosaries([item, { ...item }], now).all.total, 1);
  });
});

describe('chapletOfPractice', () => {
  for (const [title, expected] of [
    ['Terço', 'today'],
    ['Santo terço em família', 'today'],
    ['Terço do Rosário', 'today'],
    ['Terço da Divina Misericórdia', 'divine-mercy-chaplet'],
    ['TERCO DA MISERICORDIA', 'divine-mercy-chaplet'],
    ['Terço de São José', 'saint-joseph-chaplet'],
    ['Terço do Imaculado Coração de Maria', 'immaculate-heart-chaplet'],
    ['Terço Bizantino', 'byzantine-chaplet'],
    ['Terço Missionário', 'missionary-chaplet'],
    ['Santo Rosário', 'dominican-rosary'],
    ['Obra de misericórdia', null],
    ['Rezar na terça', null],
    ['Rosary', 'today'],
    ['Family rosary at night', 'today'],
    ['Full Rosary', 'dominican-rosary'],
    ['Divine Mercy Chaplet', 'divine-mercy-chaplet'],
    ['Chaplet of Saint Joseph', 'saint-joseph-chaplet'],
    ['Work of mercy', null],
    ['Santo Rosario', 'today'],
    ['Rosario completo', 'dominican-rosary'],
    ['Coroncina della Divina Misericordia', 'divine-mercy-chaplet'],
    ['Coroncina di San Giuseppe', 'saint-joseph-chaplet'],
    ['Coroncina al Cuore Immacolato di Maria', 'immaculate-heart-chaplet'],
    ['Opera di misericordia', null],
  ]) {
    it(`${title}: ${expected}`, () => assert.equal(chapletOfPractice(title), expected));
  }
});

describe('practiceFulfilledBy', () => {
  const practice = (id, title, tracker = null) => ({ id, title, tracker });
  const waiting = [
    practice('mass', 'Missa e terço', 'mass'),
    practice('morning', 'Terço da manhã'),
    practice('mercy', 'Terço da Divina Misericórdia'),
    practice('night', 'Terço da noite'),
  ];

  it('marks only a practice of the same kind', () => {
    assert.equal(practiceFulfilledBy('divine-mercy-chaplet', waiting).id, 'mercy');
    assert.equal(practiceFulfilledBy('rosary-joyful', waiting).id, 'morning');
    assert.equal(practiceFulfilledBy('dominican-rosary', waiting), undefined);
  });

  it('prefers the practice from which it was opened', () => {
    assert.equal(practiceFulfilledBy('rosary-joyful', waiting, 'night').id, 'night');
    assert.equal(practiceFulfilledBy('rosary-joyful', waiting, 'mercy').id, 'morning');
  });
});

describe('planChaplet', () => {
  const id = '3f0c1a52-7b1e-4c55-9d21-aabbccddeeff';
  const practice = (title, tracker = null) => ({ id, title, tracker });
  const count = (item) => countRosaries([item], now).byCounter;

  it('adds the chaplet of the practice to the day that was marked', () => {
    assert.deepEqual(count(planChaplet(practice('Terço'), '2026-12-29', now)), {
      rosary: { today: 1, thisMonth: 1, total: 1 },
    });
    assert.deepEqual(count(planChaplet(practice('Terço da Misericórdia'), '2026-12-28', now)), {
      'divine-mercy-chaplet': { today: 0, thisMonth: 1, total: 1 },
    });
    assert.deepEqual(count(planChaplet(practice('Terço'), '2026-11-30', now)), {
      rosary: { today: 0, thisMonth: 0, total: 1 },
    });
    assert.equal(planChaplet(practice('Santo Rosário'), '2026-12-29', now).quantity, 4);
  });

  it('leaves the other practices out', () => {
    assert.equal(planChaplet(practice('Leitura da Bíblia'), '2026-12-29', now), null);
    assert.equal(planChaplet(practice('Missa e terço', 'mass'), '2026-12-29', now), null);
  });

  it('has one valid id for each practice and day, whatever the chaplet prayed', () => {
    const marked = planChaplet(practice('Terço'), '2026-12-29', now);
    const prayedHere = planChaplet(practice('Terço'), '2026-12-29', now, 'rosary-joyful');
    assert.equal(marked.id, '3f0c1a52-7b1e-4c55-9d21-aabb20261229');
    assert.equal(prayedHere.id, marked.id);
    assert.equal(prayedHere.chaplet_id, 'rosary-joyful');
    assert.notEqual(planChaplet(practice('Terço'), '2026-12-28', now).id, marked.id);
  });

  it('counts once when marked again and nothing when unmarked', () => {
    const row = planChaplet(practice('Terço'), '2026-12-29', now);
    const change = (remove) => ({ id: String(remove), table: 'rosary_completions', row, remove });
    const total = (items, changes) =>
      countRosaries(withChapletChanges(items, changes), now).all.total;
    assert.equal(total([], [change(false)]), 1);
    assert.equal(total([row], [change(false)]), 1);
    assert.equal(total([row, prayed('rosary', now)], [change(true)]), 1);
  });

  it('is sent by the id, over data saved before the counter followed the plan', async () => {
    const row = planChaplet(practice('Terço'), '2026-12-29', now);
    const { rosary_completions: _, ...oldRows } = emptyData().rows;
    const data = addChanges({ rows: oldRows, pending: {} }, [
      { id: 'a', table: 'rosary_completions', row, remove: false },
    ]);
    assert.deepEqual(currentRows(data).rosary_completions, { [row.id]: row });

    const requests = [];
    const supabase = {
      from: (table) => ({
        upsert: async (rows, options) => {
          requests.push({ table, rows, options });
          return { error: null };
        },
      }),
    };
    const { sent } = await sendChanges(supabase, 'me', Object.values(data.pending));
    assert.equal(sent.length, 1);
    assert.deepEqual(requests, [
      {
        table: 'rosary_completions',
        rows: [{ ...row, user_id: 'me' }],
        options: { onConflict: 'id', ignoreDuplicates: true },
      },
    ]);
  });
});
