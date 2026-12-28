const { app } = require('@azure/functions');

const { requireUser, enforceDailyQuota } = require('../lib/ai-access');
const { REASONING_EFFORT, resolveModel } = require('../lib/models');
const { MAX_USER_MESSAGE_LENGTH, prepareChatMessages } = require('../lib/chat-messages');

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const MAX_COMPLETION_TOKENS = 4096;

function errorResponse(status, message) {
  return { status, jsonBody: { error: { message } } };
}

app.http('chat', {
  methods: ['GET', 'POST'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      context.warn('Missing OPENAI_API_KEY environment variable.');
      return errorResponse(503, 'A IA não está configurada no servidor.');
    }

    // Availability check used by the settings screen. It never calls OpenAI.
    if (request.method.toUpperCase() === 'GET') {
      return { status: 200, jsonBody: { ok: true } };
    }

    const { user, response: refusal } = await requireUser(request, context);

    if (refusal) {
      return refusal;
    }

    let body;

    try {
      body = await request.json();
    } catch (error) {
      context.warn('Failed to parse request body as JSON.', error);
      return errorResponse(400, 'O corpo da requisição deve ser um JSON válido.');
    }

    const messages = prepareChatMessages(body?.messages);

    if (!messages) {
      return errorResponse(
        400,
        `Envie uma pergunta com até ${MAX_USER_MESSAGE_LENGTH} caracteres.`
      );
    }

    const quotaRefusal = await enforceDailyQuota(user, context);

    if (quotaRefusal) {
      return quotaRefusal;
    }

    try {
      const response = await fetch(OPENAI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: resolveModel(body.model, 'OPENAI_CHAT_MODEL'),
          messages,
          reasoning_effort: REASONING_EFFORT,
          max_completion_tokens: MAX_COMPLETION_TOKENS,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Provider errors stay in the log: a 401 here is about our key, not the user's session.
        context.error('OpenAI API returned an error response.', response.status, data);
        return errorResponse(502, 'A IA não conseguiu responder agora. Tente novamente em instantes.');
      }

      return { status: 200, jsonBody: data };
    } catch (error) {
      context.error('Unexpected error calling OpenAI API.', error);
      return errorResponse(502, 'Não foi possível contatar a IA agora. Tente novamente em instantes.');
    }
  },
});
