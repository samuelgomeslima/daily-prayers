const { app } = require('@azure/functions');

const { authorizeAiRequest } = require('../lib/ai-access');
const { CRISIS_ANSWER, NOT_FOUND, askModel, needsHelp } = require('../lib/doctrine');
const { createLibrary, readDocuments } = require('../lib/library');

const MAX_QUESTION_LENGTH = 1000;

let library;
const getLibrary = () => (library ??= createLibrary(readDocuments()));

function errorResponse(status, message) {
  return { status, jsonBody: { error: { message } } };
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
    const body = await request.json().catch(() => null);
    const question = typeof body?.question === 'string' ? body.question.trim() : '';

    if (!question || question.length > MAX_QUESTION_LENGTH) {
      return errorResponse(400, `Envie uma pergunta com até ${MAX_QUESTION_LENGTH} caracteres.`);
    }

    if (needsHelp(question)) {
      return { status: 200, jsonBody: { found: false, answer: CRISIS_ANSWER, sources: [] } };
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      context.warn('Missing GROQ_API_KEY environment variable.');
      return errorResponse(503, 'A busca nos documentos ainda não está configurada no servidor.');
    }

    const passages = getLibrary().search(question);

    if (passages.length === 0) {
      return { status: 200, jsonBody: { found: false, answer: NOT_FOUND, sources: [] } };
    }

    const refusal = await authorizeAiRequest(request, context);

    if (refusal) {
      return refusal;
    }

    try {
      return { status: 200, jsonBody: await askModel(question, passages, apiKey) };
    } catch (error) {
      context.error('Failed to answer from the library.', error);
      return error.status === 429
        ? errorResponse(429, 'Muitas perguntas ao mesmo tempo, ou o limite gratuito de hoje acabou. Tente daqui a um minuto ou amanhã.')
        : errorResponse(502, 'Não foi possível responder agora. Tente novamente em instantes.');
    }
  },
});
