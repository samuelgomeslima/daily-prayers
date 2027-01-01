const { app } = require('@azure/functions');

const { authorizeAiRequest } = require('../lib/ai-access');
const { logError } = require('../lib/error-report');
const { readLanguage } = require('../lib/language');
const { isEmpty, readFacts, writeReview } = require('../lib/month-review');

function errorResponse(status, message) {
  return { status, jsonBody: { error: { message } } };
}

app.http('month-review', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'month-review',
  handler: async (request, context) => {
    const facts = readFacts(await request.json().catch(() => null));

    if (!facts || isEmpty(facts)) {
      return errorResponse(400, 'Não há registros deste mês para resumir.');
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      context.warn('Missing GROQ_API_KEY environment variable.');
      return errorResponse(503, 'A retrospectiva ainda não está configurada no servidor.');
    }

    const { refusal, model } = await authorizeAiRequest(request, context);

    if (refusal) {
      return refusal;
    }

    const ai = { apiKey, model };

    try {
      return { status: 200, jsonBody: { text: await writeReview(facts, ai, readLanguage(request)) } };
    } catch (error) {
      await logError(context, 'Failed to write the month review.', error);
      return error.status === 429
        ? errorResponse(429, 'Muitos pedidos ao mesmo tempo, ou o limite gratuito de hoje acabou. Tente daqui a um minuto ou amanhã.')
        : errorResponse(502, 'Não foi possível escrever agora. Tente novamente em instantes.');
    }
  },
});
