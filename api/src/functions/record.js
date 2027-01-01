const { app } = require('@azure/functions');

const { authorizeAiRequest } = require('../lib/ai-access');
const { CRISIS_ANSWERS, needsHelp } = require('../lib/crisis');
const { logError } = require('../lib/error-report');
const { readLanguage } = require('../lib/language');
const { MAX_TEXT_LENGTH, describeOptions, readRecord, recentDays } = require('../lib/record');

function errorResponse(status, message) {
  return { status, jsonBody: { error: { message } } };
}

app.http('record', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'record',
  handler: async (request, context) => {
    const body = await request.json().catch(() => null);
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const list = describeOptions(body?.options);
    const days = typeof body?.today === 'string' ? recentDays(body.today) : null;

    if (!text || text.length > MAX_TEXT_LENGTH || !list || !days) {
      return errorResponse(400, 'Não foi possível ler o pedido. Escreva-o de forma mais curta.');
    }

    if (needsHelp(text)) {
      return {
        status: 200,
        jsonBody: { items: [], notUnderstood: false, help: CRISIS_ANSWERS[readLanguage(request)] },
      };
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      context.warn('Missing GROQ_API_KEY environment variable.');
      return errorResponse(503, 'O assistente ainda não está configurado no servidor.');
    }

    const { refusal, model } = await authorizeAiRequest(request, context);

    if (refusal) {
      return refusal;
    }

    const ai = { apiKey, model };

    try {
      return {
        status: 200,
        jsonBody: await readRecord({ text, list, optionCount: body.options.length, days }, ai),
      };
    } catch (error) {
      await logError(context, 'Failed to read what to record.', error);
      return error.status === 429
        ? errorResponse(429, 'Muitos pedidos ao mesmo tempo, ou o limite gratuito de hoje acabou. Tente daqui a um minuto ou amanhã.')
        : errorResponse(502, 'O assistente não respondeu agora. Nada foi registrado. Tente de novo.');
    }
  },
});
