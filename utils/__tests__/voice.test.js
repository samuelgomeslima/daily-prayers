const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('module');
const ts = require('typescript');

const filename = path.join(__dirname, '..', 'voice.ts');
const loaded = new Module(filename);
const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
// Only the cut is tested here, and it needs neither the network nor the account.
loaded._compile(outputText.replace(/require\("@\/[^"]+"\)/g, '{}'), filename);
const { findCut } = loaded.exports;

const RATE = 16000;

describe('findCut', () => {
  it('keeps up to three minutes in one part', () => {
    assert.equal(findCut(new Float32Array(180 * RATE).fill(0.5), 0), 180 * RATE);
  });

  it('cuts a longer recording at a pause, and never past three minutes', () => {
    const samples = new Float32Array(400 * RATE).fill(0.5);
    samples.fill(0, 170 * RATE, 171 * RATE);
    const cut = findCut(samples, 0);
    assert.ok(cut > 170 * RATE && cut < 171 * RATE);

    const next = findCut(samples, cut);
    assert.ok(next > cut && next - cut <= 180 * RATE);
    assert.ok(findCut(samples, next) - next <= 180 * RATE);
  });
});
