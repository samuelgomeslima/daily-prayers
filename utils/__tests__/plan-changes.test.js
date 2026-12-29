const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('module');
const ts = require('typescript');

const filename = path.join(__dirname, '..', 'plan-changes.ts');
const loaded = new Module(filename);
loaded._compile(
  ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText,
  filename,
);
const { reviewChanges } = loaded.exports;

const mass = {
  id: 'a',
  title: 'Missa',
  description: '',
  category: 'sacrament',
  frequency: 'weekly',
  weekdays: [0],
  time_of_day: '10:00',
  tracker: 'mass',
  created_at: '2026-12-01T00:00:00Z',
};

describe('reviewChanges', () => {
  it('completes a new practice', () => {
    const [{ after }] = reviewChanges([{ action: 'add', values: { title: 'Terço' } }], []);
    assert.equal(after.frequency, 'daily');
    assert.equal(after.category, 'prayer');
  });

  it('joins two changes to one practice and keeps the rest of it', () => {
    const reviewed = reviewChanges(
      [
        { action: 'edit', ref: 1, values: { time_of_day: '18:00' } },
        { action: 'edit', ref: 1, values: { frequency: 'weekly', weekdays: [6, 0] } },
      ],
      [mass],
    );
    assert.deepEqual(reviewed, [
      { action: 'edit', before: mass, after: { ...mass, time_of_day: '18:00', weekdays: [0, 6] } },
    ]);
  });

  it('follows the rules of the form', () => {
    const [{ after }] = reviewChanges(
      [{ action: 'edit', ref: 1, values: { category: 'prayer', frequency: 'daily' } }],
      [mass],
    );
    assert.deepEqual(after.weekdays, []);
    assert.equal(after.tracker, null);
  });

  it('leaves out what changes nothing, and removes only once', () => {
    assert.deepEqual(reviewChanges([{ action: 'edit', ref: 1, values: { title: 'Missa' } }], [mass]), []);
    assert.deepEqual(
      reviewChanges(
        [{ action: 'edit', ref: 1, values: { title: 'X' } }, { action: 'remove', ref: 1 }, { action: 'remove', ref: 1 }],
        [mass],
      ),
      [{ action: 'remove', before: mass }],
    );
  });
});
