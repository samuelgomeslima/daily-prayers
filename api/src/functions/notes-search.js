const { app } = require('@azure/functions');

const { authorizeAiRequest } = require('../lib/ai-access');
const { CRISIS_ANSWERS, needsHelp } = require('../lib/crisis');
const { logError } = require('../lib/error-report');
const { chat } = require('../lib/groq');
const { readLanguage } = require('../lib/language');
const { buildMessages, parseTerms } = require('../lib/notes-search');

const MAX_QUERY_LENGTH = 200;
const MAX_COMPLETION_TOKENS = 1000;

function errorResponse(status, message) {
  return { status, jsonBody: { error: { message } } };
}

/**
 * Turns a search into related words. The app looks for them in the notes by itself: the notes
 * must never be sent here, and the search must not be logged.
 */
app.http('notes-search', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'notes-search',
  handler: async (request, context) => {
    const language = readLanguage(request);
    const body = await request.json().catch(() => null);
    const query = typeof body?.query === 'string' ? body.query.trim() : '';

    if (!query || query.length > MAX_QUERY_LENGTH) {
      return errorResponse(400, `Escreva uma busca com até ${MAX_QUERY_LENGTH} caracteres.`);
    }

    if (needsHelp(query)) {
      return { status: 200, jsonBody: { terms: [], help: CRISIS_ANSWERS[language] } };
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      context.warn('Missing GROQ_API_KEY environment variable.');
      return errorResponse(503, 'A busca pelo sentido ainda não está configurada no servidor.');
    }

    const { refusal, model } = await authorizeAiRequest(request, context);

    if (refusal) {
      return refusal;
    }

    const ai = { apiKey, model };

    try {
      const answer = await chat(
        { messages: buildMessages(query, language), max_completion_tokens: MAX_COMPLETION_TOKENS },
        ai,
      );
      return { status: 200, jsonBody: { terms: parseTerms(answer) } };
    } catch (error) {
      await logError(context, 'Failed to find related words.', error);
      return error.status === 429
        ? errorResponse(429, 'O limite gratuito da IA foi atingido. Tente daqui a um minuto ou amanhã.')
        : errorResponse(502, 'A IA não respondeu agora. Tente novamente em instantes.');
    }
  },
});
