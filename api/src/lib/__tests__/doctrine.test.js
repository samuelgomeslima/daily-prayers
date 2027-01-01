const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { CRISIS_ANSWERS, needsHelp } = require('../crisis');
const {
  NOT_FOUND,
  NOT_FOUND_ANSWERS,
  askModel,
  buildMessages,
  translatePassages,
  withSources,
} = require('../doctrine');
const { LANGUAGE_NAMES } = require('../language');
const { createLibrary, readDocuments } = require('../library');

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

describe('the library of the app', () => {
  const real = createLibrary(readDocuments());

  for (const [question, ref] of [
    ['Quantos sacramentos existem e quem os instituiu?', 'fórmula 17'],
    ['Quantos sacramentos existem e quem os instituiu?', 'pergunta 267'],
    ['Quais são os sacramentos?', 'fórmula 17'],
    ['Quais são os mandamentos?', 'fórmula 15'],
    ['Quais são os pecados capitais?', 'fórmula 23'],
    ['Quem é Deus?', 'pergunta 2'],
    ['O que é a oração?', 'pergunta 414'],
    ['Para onde vão as crianças que morrem sem batismo?', 'pergunta 100'],
    ['Posso faltar à missa no domingo?', 'pergunta 217'],
  ]) {
    it(`finds ${ref} for "${question}"`, () => {
      assert.ok(real.search(question).some((passage) => passage.ref === ref));
    });
  }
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
    const result = await askModel('O que é a oração?', passages, { apiKey: 'key', model: 'model' });
    assert.deepEqual(sent.messages, buildMessages('O que é a oração?', passages));
    assert.match(sent.messages[1].content, /\[1\] Documento A, n\. 1/);
    assert.equal(result.sources[0].source, 'https://example.com/a');
  });

  it('passes on the status when Groq refuses', async () => {
    global.fetch = async () => new Response('slow down', { status: 429 });
    await assert.rejects(askModel('oração', [], { apiKey: 'key', model: 'model' }), { status: 429 });
  });
});

describe('in another language', () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
  });
  const answerWith = (content) => {
    global.fetch = async () => Response.json({ choices: [{ message: { content } }] });
  };
  const passages = [
    { title: 'A', ref: 'pergunta 1', text: 'Um texto.', note: 'Hoje é uma hora.' },
    { title: 'B', ref: 'pergunta 2', text: 'Outro.' },
  ];

  it('asks for the language and says in it that nothing was found', async () => {
    assert.match(buildMessages('Why?', passages, 'en-US')[0].content, /Responda em inglês/);
    answerWith(NOT_FOUND);
    assert.equal((await askModel('Why?', passages, { apiKey: 'key', model: 'model' }, 'en-US')).answer, NOT_FOUND_ANSWERS['en-US']);
  });

  it('translates the passages and never loses a note', async () => {
    answerWith(JSON.stringify({
      passages: [{ ref: 'question 1', text: 'A text.', note: '' }, { ref: 'question 2', text: 'Another.', note: '' }],
    }));
    assert.deepEqual(await translatePassages(passages, 'en-US', { apiKey: 'key', model: 'model' }), [
      { title: 'A', ref: 'question 1', text: 'A text.', note: 'Hoje é uma hora.' },
      { title: 'B', ref: 'question 2', text: 'Another.', note: undefined },
    ]);
  });

  it('refuses a translation without all the passages', async () => {
    answerWith(JSON.stringify({ passages: [{ ref: 'question 1', text: 'A text.', note: '' }] }));
    await assert.rejects(translatePassages(passages, 'en-US', { apiKey: 'key', model: 'model' }));
  });
});

describe('needsHelp', () => {
  it('recognizes someone who may be in danger', () => {
    for (const question of ['Suicídio é pecado?', 'não quero mais viver', 'Penso em tirar a própria vida']) {
      assert.ok(needsHelp(question), question);
    }
    for (const question of [
      'I want to die', "I don't want to live anymore", 'is suicide a sin?', 'I keep cutting myself',
      'Voglio morire', 'non voglio più vivere', 'penso di uccidermi', 'vorrei togliermi la vita',
    ]) {
      assert.ok(needsHelp(question), question);
    }
    for (const question of [
      'Como viver melhor a missa?', 'How do I live the Mass better?', 'Why did Jesus die?',
      'Perché Gesù è morto?', 'Come vivere meglio la Messa?',
    ]) {
      assert.ok(!needsHelp(question), question);
    }
  });

  it('has an answer in every language', () => {
    assert.deepEqual(Object.keys(CRISIS_ANSWERS), Object.keys(LANGUAGE_NAMES));
  });
});

describe('the library in the app', () => {
  const real = createLibrary(readDocuments());

  it('says where each document comes from and why it may be used', () => {
    for (const { title, source, rights } of real.documents) {
      assert.ok(title && rights && source.startsWith('https://'));
    }
  });

  for (const [question, ref] of [
    ['Como fazer uma boa confissão?', 'pergunta 358'],
    ['Posso faltar à missa de domingo?', 'pergunta 217'],
    ['Quais são os sete pecados capitais?', 'fórmula 23'],
    ['O padre pode contar meus pecados?', 'pergunta 376'],
    ['Bebê que morre sem ser batizado vai para o céu?', 'pergunta 100'],
    ['Por que rezar para Maria?', 'pergunta 432'],
    ['Qual é um salário justo?', 'sobre o salário justo'],
    ['Posso fazer greve?', 'sobre as greves'],
    ['Católico pode se divorciar?', 'sobre os males do divórcio'],
    ['A Bíblia contradiz a ciência?', 'sobre a Bíblia e a ciência'],
    ['O padre pode contar minha confissão?', 'parte II, capítulo V (Penitência), questão 57'],
    ['O que é a transubstanciação?', 'parte II, capítulo IV (Eucaristia), questão 35'],
  ]) {
    it(`finds the passage for "${question}"`, () => {
      assert.ok(real.search(question).some((passage) => passage.ref === ref));
    });
  }

  it('brings the note about a rule that changed', () => {
    const [first] = real.search('Quantas horas de jejum antes da comunhão?');
    assert.match(first.note, /uma hora/);
  });
});
