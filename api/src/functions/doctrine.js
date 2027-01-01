const { app } = require('@azure/functions');

const { authorizeAiRequest } = require('../lib/ai-access');
const { CRISIS_ANSWERS, needsHelp } = require('../lib/crisis');
const {
  NOT_FOUND_ANSWERS,
  askModel,
  translatePassages,
  translateQuestion,
} = require('../lib/doctrine');
const { logError } = require('../lib/error-report');
const { DEFAULT_LANGUAGE, readLanguage } = require('../lib/language');
const { createLibrary, readDocuments } = require('../lib/library');

const MAX_QUESTION_LENGTH = 1000;
/** The question, the answer and the passages, in answerInOtherLanguage(). */
const TRANSLATED_CALLS = 3;

let library;
const getLibrary = () => (library ??= createLibrary(readDocuments()));

function errorResponse(status, message) {
  return { status, jsonBody: { error: { message } } };
}

const notFound = (language) => ({ found: false, answer: NOT_FOUND_ANSWERS[language], sources: [] });

/** The library is in Portuguese: the question goes to it, and its passages come back. */
async function answerInOtherLanguage(question, language, ai, context) {
  const passages = getLibrary().search(await translateQuestion(question, ai));

  if (passages.length === 0) {
    return notFound(language);
  }

  const answer = await askModel(question, passages, ai, language);

  if (!answer.found) {
    return answer;
  }

  try {
    const sources = await translatePassages(answer.sources, language, ai);
    return { ...answer, sources, isTranslated: true };
  } catch (error) {
    // The answer is still good with its passages in Portuguese.
    context.warn('Failed to translate the passages.', error);
    return answer;
  }
}

app.http('doctrine-library', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'doctrine',
  handler: async () => ({
    status: 200,
    headers: { 'Cache-Control': 'public, max-age=3600' },
    jsonBody: { documents: getLibrary().documents },
  }),
});

app.http('doctrine', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'doctrine',
  handler: async (request, context) => {
    const language = readLanguage(request);
    const body = await request.json().catch(() => null);
    const question = typeof body?.question === 'string' ? body.question.trim() : '';

    if (!question || question.length > MAX_QUESTION_LENGTH) {
      return errorResponse(400, `Envie uma pergunta com até ${MAX_QUESTION_LENGTH} caracteres.`);
    }

    if (needsHelp(question)) {
      return { status: 200, jsonBody: { found: false, answer: CRISIS_ANSWERS[language], sources: [] } };
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      context.warn('Missing GROQ_API_KEY environment variable.');
      return errorResponse(503, 'A busca nos documentos ainda não está configurada no servidor.');
    }

    const isPortuguese = language === DEFAULT_LANGUAGE;
    // Without passages there is nothing to ask, and the person keeps the request of the day.
    const passages = isPortuguese ? getLibrary().search(question) : [];

    if (isPortuguese && passages.length === 0) {
      return { status: 200, jsonBody: notFound(language) };
    }

    const { refusal, model } = await authorizeAiRequest(request, context, isPortuguese ? 1 : TRANSLATED_CALLS);

    if (refusal) {
      return refusal;
    }

    const ai = { apiKey, model };

    try {
      return {
        status: 200,
        jsonBody: isPortuguese
          ? await askModel(question, passages, ai)
          : await answerInOtherLanguage(question, language, ai, context),
      };
    } catch (error) {
      await logError(context, 'Failed to answer from the library.', error);
      return error.status === 429
        ? errorResponse(429, 'Muitas perguntas ao mesmo tempo, ou o limite gratuito de hoje acabou. Tente daqui a um minuto ou amanhã.')
        : errorResponse(502, 'Não foi possível responder agora. Tente novamente em instantes.');
    }
  },
});
