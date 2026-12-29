const fs = require('node:fs');
const path = require('node:path');

const LIBRARY_DIR = path.join(__dirname, '..', 'data', 'library');

// The usual BM25 constants: how fast a repeated word stops counting, and how much length weighs.
const K1 = 1.2;
const B = 0.75;

const STOPWORDS = new Set(
  `a ao aos aquela aquele aquilo as ate com como da das de dela dele deles do dos e ela elas ele eles em
  entre era essa esse esta estar este eu foi ha isso isto ja lhe lhes mais mas me mesmo meu minha muito na
  nao nas nem no nos nossa nosso num numa o os ou para pela pelas pelo pelos per por porque pode posso qual
  quais quando que quem se sem ser seu seus so sobre sua suas sao tambem te tem ter um uma voce vos diz
  fala explique quanto quanta quantos quantas existe existem significa igreja catolica catolico deve devo fazer faz`.split(/\s+/),
);

// What people write, and the words that the documents use for it.
const SYNONYMS = {
  bebe: 'crianca',
  capitais: 'vicios capitais',
  ceu: 'paraiso',
  divorciar: 'divorcio matrimonio indissoluvelmente',
  divorcio: 'matrimonio indissoluvelmente',
  faltar: 'preceito',
  casamento: 'matrimonio',
  casar: 'matrimonio',
  comungar: 'comunhao',
  confirmacao: 'crisma',
  hostia: 'eucaristia',
  mandamentos: 'decalogo',
  maria: 'nossa senhora',
  mentir: 'mentira falsidade',
  morrer: 'morte',
  padre: 'sacerdote confessor',
  perdoar: 'perdao ofensas',
  reconciliacao: 'penitencia confissao',
  roubar: 'furtos',
  uncao: 'extrema uncao',
};

// "Quais são os sete sacramentos?" is what answers "quantos" and "quais", but who asks does not
// write the number, and the answer is a list of other words.
const ASKS_FOR_LIST = /\b(quais|quantos|quantas)\b/i;
const LIST_HEADING = /^Quais são [ao]s (dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez) /;

/** Word stems without accents, so that "orações" finds "oração". */
function tokenize(text) {
  return wordsOf(text).map(stem);
}

function wordsOf(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !STOPWORDS.has(word));
}

/** The words of a question, with the ones that the documents would use. */
function tokenizeQuestion(question) {
  return wordsOf(question).flatMap((word) => tokenize(`${word} ${SYNONYMS[word] ?? ''}`));
}

function stem(word) {
  if (word.length < 4) {
    return word;
  }

  return word
    .replace(/(oes|aes)$/, 'ao')
    .replace(/([aeou])is$/, '$1l')
    .replace(/ns$/, 'm')
    .replace(/([rz])es$/, '$1')
    .replace(/s$/, '')
    .replace(/(.{3})[aeo]$/, '$1');
}

/**
 * Prepares the search. Each document is { id, title, author, year, translation, source, rights, omitted,
 * passages: [{ ref, section, heading, text, note }] }, where the heading holds the questions that the
 * passage answers, in our words, and the note says what changed since then. The whole
 * library stays in memory: it is a few megabytes of text.
 */
function createLibrary(documents) {
  const passages = documents.flatMap((document) =>
    document.passages.map(({ ref, section = '', heading = '', text, note }) => {
      const counts = new Map();
      const tokens = tokenize(`${section} ${heading} ${text}`);
      tokens.forEach((token) => counts.set(token, (counts.get(token) ?? 0) + 1));
      // The question that a passage answers tells best what it is about.
      const isList = LIST_HEADING.test(text);
      const headings = (heading || text.slice(0, text.indexOf('?') + 1).replace(LIST_HEADING, ''))
        .split('?')
        .map((question) => new Set(tokenize(question)))
        .filter(({ size }) => size > 0);
      return { document, ref, text, note, counts, headings, isList, length: tokens.length };
    }),
  );

  const averageLength =
    passages.reduce((total, passage) => total + passage.length, 0) / (passages.length || 1);
  const frequency = new Map();
  passages.forEach(({ counts }) =>
    counts.forEach((_count, token) => frequency.set(token, (frequency.get(token) ?? 0) + 1)),
  );

  /** The best passages for a question, from the most to the least relevant. */
  function search(question, { limit = 8, perDocument = 8, maxCharacters = 8000 } = {}) {
    const terms = [...new Set(tokenizeQuestion(question))].filter((term) => frequency.has(term));
    const asksForList = ASKS_FOR_LIST.test(question);
    const ranked = passages
      .map((passage) => ({ passage, score: scoreOf(passage, terms, asksForList) }))
      .filter(({ score }) => score > 0)
      .sort((first, second) => second.score - first.score);

    const chosen = [];
    const used = new Map();
    let characters = 0;

    for (const { passage } of ranked) {
      const fromDocument = used.get(passage.document.id) ?? 0;

      if (chosen.length === limit) {
        break;
      }

      if (fromDocument < perDocument && characters + passage.text.length <= maxCharacters) {
        chosen.push(passage);
        used.set(passage.document.id, fromDocument + 1);
        characters += passage.text.length;
      }
    }

    return chosen.map(({ document, ref, text, note }) => ({
      title: document.title,
      author: document.author,
      year: document.year,
      source: document.source,
      ref,
      text,
      note,
    }));
  }

  function scoreOf({ counts, headings, isList, length }, terms, asksForList) {
    const matchOf = (heading) => terms.filter((term) => heading.has(term)).length / heading.size;
    const heading = headings.reduce(
      (best, other) => (matchOf(other) > matchOf(best) ? other : best),
      headings[0] ?? new Set(),
    );
    const headingMatch = heading.size > 0 ? matchOf(heading) * (asksForList && isList ? 3 : 1) : 0;

    return terms.reduce((score, term) => {
      const count = counts.get(term) ?? 0;
      const rarity = Math.log(1 + (passages.length - frequency.get(term) + 0.5) / (frequency.get(term) + 0.5));

      if (heading.has(term)) {
        score += rarity * headingMatch;
      }

      return score + (rarity * count * (K1 + 1)) / (count + K1 * (1 - B + (B * length) / averageLength));
    }, 0);
  }

  return {
    search,
    documents: documents.map(({ passages: _passages, ...details }) => details),
  };
}

function readDocuments(directory = LIBRARY_DIR) {
  return fs
    .readdirSync(directory)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => JSON.parse(fs.readFileSync(path.join(directory, name), 'utf8')));
}

module.exports = { createLibrary, readDocuments, tokenize };
