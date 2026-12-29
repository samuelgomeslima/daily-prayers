// Finds notes by related words. It runs on the device, so the notes never go to the AI.

const STOPWORDS = new Set(
  `a ao aos aquela aquele aquilo as ate com como da das de dela dele do dos e ela elas ele eles em entre era
  essa esse esta estar estava este estou eu foi ha isso isto ja lhe mais mas me mesmo meu meus minha minhas
  muito na nao nas nem no nos num numa o onde os ou para pela pelas pelo pelos por porque pra qual quais
  quando que quem se sem ser seu seus so sobre sua suas sou tambem te tem tenho ter tinha tive tudo um uma
  uns vez vezes voce
  algo alguma algum alguns anotacao anotacoes anotado anotar anotei assunto buscar busque dia dias
  disse encontrar encontre escrevi escrever escrito falar falei fala mostrar mostre nota notas procurar
  procure quero registrei`.split(/\s+/),
);

// The longest first, because only one comes off.
const VERB_ENDINGS =
  /(?:ariam|eriam|iriam|assem|essem|issem|avam|aram|eram|iram|amos|emos|imos|ando|endo|indo|ados|idos|adas|idas|aria|eria|iria|asse|esse|isse|arei|erei|irei|ado|ido|ada|ida|ava|ou|ei|eu|iu|ar|er|ir|am|em)$/;

const OWN_WEIGHT = 3;

/** Brings the forms of a word together: "irritei" and "irritado", "orações" and "oração". */
function stem(word) {
  if (word.length < 4) {
    return word;
  }

  const singular = word
    .replace(/(oes|aes)$/, 'ao')
    .replace(/([aeou])is$/, '$1l')
    .replace(/ns$/, 'm')
    .replace(/([rz])es$/, '$1')
    .replace(/s$/, '');

  if (singular.endsWith('ao')) {
    return singular;
  }

  const withoutVerb = singular.replace(VERB_ENDINGS, '');
  return withoutVerb.length >= 3 && withoutVerb !== singular
    ? withoutVerb
    : singular.replace(/(.{3})[aeo]$/, '$1');
}

/** The words of a text as they were written, each with its stem. */
function readWords(text) {
  return (text.normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? [])
    .map((word) => {
      const plain = word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      return { word: word.toLowerCase(), plain, stem: stem(plain) };
    })
    .filter(({ plain }) => plain.length > 1 && !STOPWORDS.has(plain));
}

/**
 * The notes that have words of the search or related to it, from the most to the least relevant,
 * each with the words that were found. A word in few notes says more than one in all of them.
 */
function searchNotes(notes, query, relatedWords) {
  const weights = new Map();

  relatedWords.forEach((related, index) => {
    for (const { stem: term } of readWords(related)) {
      if (!weights.has(term)) {
        weights.set(term, 1 - index / (2 * relatedWords.length));
      }
    }
  });

  readWords(query).forEach(({ stem: term }) => weights.set(term, OWN_WEIGHT));

  const found = notes.map((note) => {
    const matches = new Map();

    for (const { word, stem: term } of readWords(`${note.title} ${note.content}`)) {
      if (weights.has(term) && !matches.has(term)) {
        matches.set(term, word);
      }
    }

    return { note, matches };
  });

  const frequency = new Map();
  found.forEach(({ matches }) =>
    matches.forEach((_word, term) => frequency.set(term, (frequency.get(term) ?? 0) + 1)),
  );

  const valueOf = (term) => weights.get(term) * Math.log(1 + notes.length / frequency.get(term));

  return found
    .filter(({ matches }) => matches.size > 0)
    .map(({ note, matches }) => {
      const terms = [...matches.keys()].sort((first, second) => valueOf(second) - valueOf(first));
      return {
        note,
        words: terms.map((term) => matches.get(term)),
        score: terms.reduce((total, term) => total + valueOf(term), 0),
      };
    })
    .sort((first, second) => second.score - first.score)
    .map(({ note, words }) => ({ note, words }));
}

module.exports = { searchNotes };
