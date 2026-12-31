const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { describePlan, proposeChanges, readChanges } = require('../life-plan');
const { MAX_BYTES, isValidRecording, transcribe } = require('../transcription');

function wav(seconds, { sampleRate = 16000 } = {}) {
  const size = seconds * 32000;
  const audio = Buffer.alloc(44 + size);
  audio.write('RIFF', 0, 'latin1');
  audio.writeUInt32LE(36 + size, 4);
  audio.write('WAVEfmt ', 8, 'latin1');
  audio.writeUInt32LE(16, 16);
  audio.writeUInt16LE(1, 20);
  audio.writeUInt16LE(1, 22);
  audio.writeUInt32LE(sampleRate, 24);
  audio.writeUInt32LE(sampleRate * 2, 28);
  audio.writeUInt16LE(2, 32);
  audio.writeUInt16LE(16, 34);
  audio.write('data', 36, 'latin1');
  audio.writeUInt32LE(size, 40);
  return audio;
}

const originalFetch = global.fetch;
afterEach(() => {
  global.fetch = originalFetch;
});

describe('isValidRecording', () => {
  it('accepts what the app records, up to three minutes', () => {
    assert.ok(isValidRecording(wav(1)));
    assert.equal(wav(180).length, MAX_BYTES);
    assert.ok(isValidRecording(wav(180)));
  });

  it('refuses what could cost more than it seems, or is not a recording', () => {
    assert.ok(!isValidRecording(wav(181)));
    assert.ok(!isValidRecording(wav(1, { sampleRate: 8000 })));
    assert.ok(!isValidRecording(wav(2).subarray(0, 32044)));
    assert.ok(!isValidRecording(Buffer.from('OggS'.repeat(100))));
    assert.ok(!isValidRecording(Buffer.alloc(0)));
  });
});

describe('transcribe', () => {
  it('sends the audio in Portuguese and leaves out what was made up over silence', async () => {
    let form;
    global.fetch = async (_url, { body }) => {
      form = body;
      return Response.json({
        text: ' Senhor, obrigado. Legendas pela comunidade',
        segments: [
          { text: ' Senhor, obrigado.', no_speech_prob: 0.01, avg_logprob: -0.2 },
          { text: ' Legendas pela comunidade', no_speech_prob: 0.9, avg_logprob: -0.9 },
        ],
      });
    };
    assert.equal(await transcribe(wav(1), 'key'), 'Senhor, obrigado.');
    assert.equal(form.get('language'), 'pt');
    assert.equal(form.get('file').size, 32044);
  });

  it('passes on the status when Groq refuses', async () => {
    global.fetch = async () => new Response('slow down', { status: 429 });
    await assert.rejects(transcribe(wav(1), 'key'), { status: 429 });
  });
});

const ai = { apiKey: 'key', model: 'openai/gpt-oss-20b' };

const keep = {
  ref: null, title: null, description: null, category: 'keep',
  frequency: 'keep', weekdays: [], time_of_day: null, tracker: 'keep',
};

describe('describePlan', () => {
  it('numbers the practices and refuses what is not a plan', () => {
    const terco = { title: 'Terço', description: 'em\nfamília', frequency: 'weekly', weekdays: [1, 3], time_of_day: '19:00' };
    assert.equal(describePlan([terco]), '1. Terço | toda semana (segunda, quarta) | 19:00 | em família');
    assert.equal(describePlan([]), '(vazio)');
    assert.equal(describePlan(undefined), null);
    assert.equal(describePlan([null]), null);
    assert.equal(describePlan([{ ...terco, frequency: 'yearly' }]), null);
  });
});

describe('readChanges', () => {
  it('keeps only what the change sets', () => {
    assert.deepEqual(readChanges([{ ...keep, action: 'edit', ref: 1, time_of_day: '20:00' }], 1), [
      { action: 'edit', ref: 1, values: { time_of_day: '20:00' } },
    ]);
    assert.deepEqual(readChanges([{ ...keep, action: 'edit', ref: 1, time_of_day: '' }], 1)[0].values, {
      time_of_day: null,
    });
  });

  it('fixes values that the database would refuse', () => {
    const [{ values }] = readChanges(
      [{ ...keep, action: 'add', title: ` ${'a'.repeat(200)}`, frequency: 'weekly', weekdays: [6, 1, 1, 9], time_of_day: '7:30' }],
      0,
    );
    assert.equal(values.title.length, 120);
    assert.deepEqual(values.weekdays, [1, 6]);
    assert.equal(values.time_of_day, '07:30');
    assert.equal(readChanges([{ ...keep, action: 'add', title: 'A', time_of_day: '25:00' }], 0)[0].values.time_of_day, undefined);
  });

  it('drops a practice without a name or that is not in the plan', () => {
    assert.deepEqual(
      readChanges([{ ...keep, action: 'add' }, { ...keep, action: 'remove', ref: 3 }, { ...keep, action: 'edit' }], 2),
      [],
    );
  });
});

describe('proposeChanges', () => {
  it('asks for a suggestion without the plan when the person tells their routine', async () => {
    const sent = [];
    global.fetch = async (_url, { body }) => {
      sent.push(JSON.parse(body));
      return Response.json({ choices: [{ message: { content: '{"changes":[],"message":" Oi "}' } }] });
    };
    const request = { text: 'Acordo às seis', plan: '1. Terço | todo dia', practiceCount: 1 };
    assert.deepEqual(await proposeChanges(request, ai), { changes: [], message: 'Oi' });
    await proposeChanges({ ...request, isRoutine: true }, ai);
    assert.match(sent[0].messages[1].content, /1\. Terço/);
    assert.doesNotMatch(sent[1].messages[1].content, /Terço/);
    assert.notEqual(sent[0].messages[0].content, sent[1].messages[0].content);
    // Together with the longest text and plan, this keeps a request near 5,000 input tokens.
    for (const { messages } of sent) {
      assert.ok(messages[0].content.length < 3500, `${messages[0].content.length}`);
    }
  });
});
