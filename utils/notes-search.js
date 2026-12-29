// Finds notes by related words. It runs on the device, so the notes never go to the AI.

const STOPWORDS = {
  'pt-BR': wordSet(`a ao aos aquela aquele aquilo as ate com como da das de dela dele do dos e ela elas ele eles em entre era
  essa esse esta estar estava este estou eu foi ha isso isto ja lhe mais mas me mesmo meu meus minha minhas
  muito na nao nas nem no nos num numa o onde os ou para pela pelas pelo pelos por porque pra qual quais
  quando que quem se sem ser seu seus so sobre sua suas sou tambem te tem tenho ter tinha tive tudo um uma
  uns vez vezes voce
  algo alguma algum alguns anotacao anotacoes anotado anotar anotei assunto buscar busque dia dias
  disse encontrar encontre escrevi escrever escrito falar falei fala mostrar mostre nota notas procurar
  procure quero registrei`),
  'en-US': wordSet(`about above after again all also am an and any are as at be because been before being but by
  can could did do does doing down each few for from get got had has have he her here him his how if in into is
  it its just like me more most my no nor not now of off on one only or other our out over own same she should so
  some such than that the their them then there these they this those through to too up very was we were what
  when where which while who why will with would you your
  day days find found look looking note noted notes search show something thing things wrote write writing
  written say said tell`),
  'it-IT': wordSet(`a ad ai al alla alle allo anche ancora avere aveva c che chi ci come con cosa cose cui da dagli
  dai dal dalla dalle de degli dei del della delle dello di dopo dove e ed era ero essere gli ha hai hanno ho i il
  in io l la le lei li lo loro lui ma me mi mia mie miei mio molto ne negli nei nel nella nelle nello no noi non
  o ogni per perche piu poi puo qual quale quali quando quanto quella quelle quello questa queste questi questo
  se sei si sia siamo solo sono sta su sua sue sui sul sulla sulle suo suoi te ti tra tu tuo tua tutto tutti un
  una uno vi voi
  annotato annotazione appunti appunto cerca cercare giorni giorno mostra nota note parla parlo qualcosa scritto
  scrivere scrissi trova trovare`),
};

/**
 * What starts a word, with three letters or more, and what ends its forms, in the languages whose
 * stems are simpler to find.
 */
const ENDINGS = {
  'en-US': /^(.{3,}?)(?:fulness|iness|ingly|edly|ness|fully|ful|ing|ied|ies|ed|ly|es|s)$/,
  'it-IT':
    /^(.{3,}?)(?:azioni|azione|amento|amenti|imento|imenti|avano|evano|ivano|iamo|ando|endo|arsi|ersi|irsi|armi|ermi|irmi|are|ere|ire|ato|ata|ati|ate|uto|uta|uti|ute|ito|ita|iti|ite|avo|evo|ivo|ava|eva|iva|ano|ono|ai|ii|io|ia|ie|a|e|i|o)$/,
};

// The longest first, because only one comes off.
const VERB_ENDINGS =
  /(?:ariam|eriam|iriam|assem|essem|issem|avam|aram|eram|iram|amos|emos|imos|ando|endo|indo|ados|idos|adas|idas|aria|eria|iria|asse|esse|isse|arei|erei|irei|ado|ido|ada|ida|ava|ou|ei|eu|iu|ar|er|ir|am|em)$/;

const OWN_WEIGHT = 3;

/** Brings the forms of a word together: "irritei" and "irritado", "orações" and "oração". */
function stem(word, language) {
  if (word.length < 4) {
    return word;
  }

  if (ENDINGS[language]) {
    const root = word.replace(ENDINGS[language], '$1');
    // "peaceful" meets "peace", "happiness" meets "happy" and "running" meets "run".
    return root
      .replace(/(...)e$/, '$1')
      .replace(/(..[^aeiou])y$/, '$1')
      .replace(/([^aeiou])\1$/, '$1');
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
function readWords(text, language) {
  return (text.normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? [])
    .map((word) => {
      const plain = word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      return { word: word.toLowerCase(), plain, stem: stem(plain, language) };
    })
    .filter(({ plain }) => plain.length > 1 && !STOPWORDS[language].has(plain));
}

/**
 * The notes that have words of the search or related to it, from the most to the least relevant,
 * each with the words that were found. A word in few notes says more than one in all of them.
 */
function searchNotes(notes, query, relatedWords, language = 'pt-BR') {
  const weights = new Map();

  relatedWords.forEach((related, index) => {
    for (const { stem: term } of readWords(related, language)) {
      if (!weights.has(term)) {
        weights.set(term, 1 - index / (2 * relatedWords.length));
      }
    }
  });

  readWords(query, language).forEach(({ stem: term }) => weights.set(term, OWN_WEIGHT));

  const found = notes.map((note) => {
    const matches = new Map();

    for (const { word, stem: term } of readWords(`${note.title} ${note.content}`, language)) {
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

/** Written with "function" because the lists above are made when the file loads. */
function wordSet(words) {
  return new Set(words.trim().split(/\s+/));
}

module.exports = { searchNotes };
