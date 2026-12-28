const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { filterConfessions, filterMasses, groupMassesByTime, listNeighborhoods } = require('../mass-times.js');

const mass = (time, name, neighborhood = null, day = 0) => ({ day, time, name, neighborhood, notes: [] });
const masses = [
  mass(null, 'Igreja D'),
  mass('19:00', 'Igreja São José', 'Centro'),
  mass('07:00', 'Paróquia B', 'Floresta'),
  mass('07:00', 'Paróquia A', 'Centro'),
  mass('07:00', 'Paróquia C', 'Centro', 1),
];

describe('mass times filters', () => {
  it('filters by day and neighborhood, ordered by time and name', () => {
    assert.deepEqual(filterMasses(masses, { day: 0 }).map((item) => item.name), [
      'Paróquia A',
      'Paróquia B',
      'Igreja São José',
      'Igreja D',
    ]);
    assert.equal(filterMasses(masses, { day: 0, neighborhood: 'Centro' }).length, 2);
  });

  it('searches without accents and across fields', () => {
    assert.deepEqual(filterMasses(masses, { day: 0, search: 'sao jose centro' }).map((item) => item.name), [
      'Igreja São José',
    ]);
  });

  it('groups by time', () => {
    const groups = groupMassesByTime(filterMasses(masses, { day: 0 }));
    assert.deepEqual(groups.map((group) => [group.time, group.masses.length]), [['07:00', 2], ['19:00', 1], [null, 1]]);
  });

  it('keeps confession places without fixed days on every day', () => {
    const places = [
      { name: 'B', address: '', neighborhood: 'Centro', days: null, schedule: [] },
      { name: 'A', address: '', neighborhood: 'Centro', days: [2], schedule: [] },
    ];
    assert.deepEqual(filterConfessions(places, { day: 0 }).map((item) => item.name), ['B']);
    assert.deepEqual(filterConfessions(places, { day: 2 }).map((item) => item.name), ['A', 'B']);
  });

  it('lists each neighborhood once', () => {
    assert.deepEqual(listNeighborhoods(masses), ['Centro', 'Floresta']);
  });
});
