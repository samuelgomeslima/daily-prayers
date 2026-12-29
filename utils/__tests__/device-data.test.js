const { it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('module');
const ts = require('typescript');

const filename = path.join(__dirname, '..', 'device-data.ts');
const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});

function load(storage) {
  const loaded = new Module(filename);
  loaded.require = () => ({ __esModule: true, default: storage });
  loaded._compile(outputText, filename);
  return loaded.exports;
}

it('erases only what belongs to the deleted account', async () => {
  const keys = [
    '@daily-prayers/devotion/ana',
    '@daily-prayers/confession-exam/ana',
    '@daily-prayers/pending-rosaries/ana',
    '@daily-prayers/month-reviews/ana',
    '@daily-prayers/devotion/guest',
    '@daily-prayers/devotion/joana',
    '@daily-prayers/theme-preference',
    'other-site/ana',
  ];
  let removed;
  const saved = [];
  const { eraseDeviceData, saveOnDevice } = load({
    setItem: async (key) => saved.push(key),
    getAllKeys: async () => keys,
    multiRemove: async (list) => {
      removed = list;
    },
  });

  await saveOnDevice(keys[0], '{}');
  await eraseDeviceData('ana');
  assert.deepEqual(removed, keys.slice(0, 4));

  // A write that arrives late must not bring the data back.
  await saveOnDevice(keys[1], '{}');
  await saveOnDevice(keys[5], '{}');
  assert.deepEqual(saved, [keys[0], keys[5]]);
});
