// Someone may write in a language that is not the one of the app, so all of them are always looked for.
const CRISIS = new RegExp(
  [
    'suic[ií]d',
    'me matar|tirar a (minha|pr[oó]pria) vida|n[aã]o quero (mais )?viver|quero morrer|me (cortar|machucar|ferir)\\b',
    "\\bkill(ing)? myself|\\b(end|ending|take|taking) my (own )?life|\\b(don['’]?t|do not) want to (live|be alive)|\\bwant to die\\b|\\bwish i (was|were) dead|\\b(cut|cutting|hurt|hurting|harm|harming) myself|\\bself[- ]?harm",
    "\\b(uccider|ammazzar|tagliar|ferir)mi\\b|\\bmi (voglio )?(uccid|ammazz)|\\btoglier(mi|si) la vita|\\bfarla finita|\\bnon voglio (più |piu )?vivere|\\bvoglio morire|\\bfarmi (del )?male",
  ].join('|'),
  'i',
);

/** What a person who may be in danger reads, with the phone numbers of each country. */
const CRISIS_ANSWERS = {
  'pt-BR':
    'Se você está pensando em se machucar ou em tirar a própria vida, não fique só com isso. Ligue agora para o CVV, no 188: é gratuito, sigiloso e funciona 24 horas. Se houver perigo imediato, ligue para o SAMU, no 192. Procure também alguém de confiança ou um sacerdote. Sua vida tem valor, e há ajuda.',
  'en-US':
    'If you are thinking about hurting yourself or ending your life, do not stay alone with this. In the United States, call or text 988 now, the Suicide & Crisis Lifeline: it is free, confidential and open 24 hours a day. If there is immediate danger, call 911. In another country, call the local emergency number. Reach out also to someone you trust or to a priest. Your life has value, and there is help.',
  'it-IT':
    'Se stai pensando di farti del male o di toglierti la vita, non affrontarlo in solitudine. In Italia, chiama subito Telefono Amico, allo 02 2327 2327: risponde 24 ore su 24. Se c’è un pericolo immediato, chiama il 112. In un altro Paese, chiama il numero di emergenza locale. Cerca anche una persona di fiducia o un sacerdote. La tua vita ha valore e c’è chi può aiutarti.',
};

/** Whether the text seems to come from someone who needs help, and not an answer of the AI. */
const needsHelp = (text) => CRISIS.test(text);

module.exports = { CRISIS_ANSWERS, needsHelp };
