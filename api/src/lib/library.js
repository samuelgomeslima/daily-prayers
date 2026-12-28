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
  fala explique igreja catolica catolico deve devo fazer faz`.split(/\s+/),
);

/** Word stems without accents, so that "orações" finds "oração". */
function tokenize(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !STOPWORDS.has(word))
    .map(stem);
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
 * Prepares the search. Each document is { id, title, author, year, translation, source, rights,
 * passages: [{ ref, text }] }. The whole library stays in memory: it is a few megabytes of text.
 */
function createLibrary(documents) {
  const passages = documents.flatMap((document) =>
    document.passages.map(({ ref, text }) => {
      const counts = new Map();
      const tokens = tokenize(`${document.title} ${ref} ${text}`);
      tokens.forEach((token) => counts.set(token, (counts.get(token) ?? 0) + 1));
      return { document, ref, text, counts, length: tokens.length };
    }),
  );

  const averageLength =
    passages.reduce((total, passage) => total + passage.length, 0) / (passages.length || 1);
  const frequency = new Map();
  passages.forEach(({ counts }) =>
    counts.forEach((_count, token) => frequency.set(token, (frequency.get(token) ?? 0) + 1)),
  );

  /** The best passages for a question, from the most to the least relevant. */
  function search(question, { limit = 6, perDocument = 4, maxCharacters = 8000 } = {}) {
    const terms = [...new Set(tokenize(question))].filter((term) => frequency.has(term));
    const ranked = passages
      .map((passage) => ({ passage, score: scoreOf(passage, terms) }))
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

    return chosen.map(({ document, ref, text }) => ({
      title: document.title,
      author: document.author,
      year: document.year,
      source: document.source,
      ref,
      text,
    }));
  }

  function scoreOf({ counts, length }, terms) {
    return terms.reduce((score, term) => {
      const count = counts.get(term) ?? 0;
      const rarity = Math.log(1 + (passages.length - frequency.get(term) + 0.5) / (frequency.get(term) + 0.5));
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
