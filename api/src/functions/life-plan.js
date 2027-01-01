const { app } = require('@azure/functions');

const { authorizeAiRequest } = require('../lib/ai-access');
const { CRISIS_ANSWERS, needsHelp } = require('../lib/crisis');
const { logError } = require('../lib/error-report');
const { readLanguage } = require('../lib/language');
const { MAX_PLAN_LENGTH, MAX_TEXT_LENGTH, describePlan, proposeChanges } = require('../lib/life-plan');

function errorResponse(status, message) {
  return { status, jsonBody: { error: { message } } };
}

app.http('life-plan', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'life-plan',
  handler: async (request, context) => {
    const language = readLanguage(request);
    const body = await request.json().catch(() => null);
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const plan = describePlan(body?.practices);

    if (!text || text.length > MAX_TEXT_LENGTH || plan === null) {
      return errorResponse(400, `O texto precisa ter até ${MAX_TEXT_LENGTH} caracteres. Encurte-o e tente de novo.`);
    }

    if (plan.length > MAX_PLAN_LENGTH) {
      return errorResponse(400, 'Seu plano é grande demais para ser atualizado por áudio. Edite as práticas uma a uma.');
    }

    if (needsHelp(text)) {
      return { status: 200, jsonBody: { changes: [], message: CRISIS_ANSWERS[language] } };
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      context.warn('Missing GROQ_API_KEY environment variable.');
      return errorResponse(503, 'O plano por áudio ainda não está configurado no servidor.');
    }

    const { refusal, model } = await authorizeAiRequest(request, context);

    if (refusal) {
      return refusal;
    }

    const ai = { apiKey, model };

    try {
      return {
        status: 200,
        jsonBody: await proposeChanges(
          {
            text,
            plan,
            practiceCount: body.practices.length,
            isRoutine: body.isRoutine === true,
            language,
          },
          ai,
        ),
      };
    } catch (error) {
      await logError(context, 'Failed to propose changes to the life plan.', error);
      return error.status === 429
        ? errorResponse(429, 'Muitos pedidos ao mesmo tempo, ou o limite gratuito de hoje acabou. Tente daqui a um minuto ou amanhã.')
        : errorResponse(502, 'Não foi possível montar as mudanças agora. Tente de novo, ou peça menos mudanças de uma vez.');
    }
  },
});
