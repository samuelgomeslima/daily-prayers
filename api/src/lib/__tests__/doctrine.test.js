const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { NOT_FOUND, askModel, buildMessages, withSources } = require('../doctrine');
const { createLibrary } = require('../library');

const library = createLibrary([
  {
    id: 'a',
    title: 'Documento A',
    source: 'https://example.com/a',
    passages: [
      { ref: 'n. 1', text: 'A oração é a elevação da alma a Deus.' },
      { ref: 'n. 2', text: 'O jejum é uma penitência.' },
    ],
  },
  { id: 'b', title: 'Documento B', passages: [{ ref: 'n. 1', text: 'O salário deve ser justo.' }] },
]);

describe('createLibrary', () => {
  it('finds a passage by another form of the word, with or without accents', () => {
    for (const question of ['Para que servem as orações?', 'oracao']) {
      assert.deepEqual(library.search(question).map(({ title, ref }) => [title, ref]), [['Documento A', 'n. 1']]);
    }
  });

  it('finds nothing for a question outside the library or made of common words', () => {
    assert.deepEqual(library.search('Qual a capital da Austrália?'), []);
    assert.deepEqual(library.search('o que é isso'), []);
  });

  it('respects the limits', () => {
    assert.equal(library.search('oração jejum salário', { limit: 2 }).length, 2);
    assert.equal(library.search('oração jejum', { perDocument: 1 }).length, 1);
    assert.equal(library.search('oração', { maxCharacters: 10 }).length, 0);
  });

  it('lists the documents without their text', () => {
    assert.equal(library.documents.length, 2);
    assert.equal(library.documents[0].passages, undefined);
  });
});

describe('withSources', () => {
  const passages = [{ ref: 'um' }, { ref: 'dois' }, { ref: 'três' }];

  it('keeps the cited passages and numbers them in order', () => {
    assert.deepEqual(withSources('Primeiro [3]. Depois [1, 3].', passages), {
      found: true,
      answer: 'Primeiro [1]. Depois [2][1].',
      sources: [passages[2], passages[0]],
    });
  });

  it('drops a citation that does not exist and reads the brackets of gpt-oss', () => {
    const result = withSources('Certo 【2†L1】. Errado [9].', passages);
    assert.equal(result.answer, 'Certo [1]. Errado.');
    assert.deepEqual(result.sources, [passages[1]]);
  });

  it('hides an answer without a source', () => {
    assert.deepEqual(withSources('Eu acho que sim.', passages), { found: false, answer: NOT_FOUND, sources: [] });
  });
});

describe('askModel', () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('sends the numbered passages and returns the cited ones', async () => {
    const passages = library.search('oração');
    let sent;
    global.fetch = async (_url, options) => {
      sent = JSON.parse(options.body);
      return Response.json({ choices: [{ message: { content: 'É elevar a alma a Deus [1].' } }] });
    };
    const result = await askModel('O que é a oração?', passages, 'key');
    assert.deepEqual(sent.messages, buildMessages('O que é a oração?', passages));
    assert.match(sent.messages[1].content, /\[1\] Documento A, n\. 1/);
    assert.equal(result.sources[0].source, 'https://example.com/a');
  });

  it('passes on the status when Groq refuses', async () => {
    global.fetch = async () => new Response('slow down', { status: 429 });
    await assert.rejects(askModel('oração', [], 'key'), { status: 429 });
  });
});
