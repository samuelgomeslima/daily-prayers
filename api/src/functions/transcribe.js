const { app } = require('@azure/functions');

const { authorizeAiRequest } = require('../lib/ai-access');
const { logError } = require('../lib/error-report');
const { readLanguage } = require('../lib/language');
const { MAX_BYTES, isValidRecording, transcribe } = require('../lib/transcription');

function errorResponse(status, message) {
  return { status, jsonBody: { error: { message } } };
}

// The audio and its text are personal: they are neither stored nor written to the logs.
app.http('transcribe', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'transcribe',
  handler: async (request, context) => {
    if (Number(request.headers.get('content-length')) > MAX_BYTES) {
      return errorResponse(413, 'Envie um áudio de até 3 minutos.');
    }

    const audio = Buffer.from(await request.arrayBuffer());

    if (!isValidRecording(audio)) {
      return errorResponse(400, 'Não foi possível ler o áudio. Grave de novo, com até 3 minutos.');
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      context.warn('Missing GROQ_API_KEY environment variable.');
      return errorResponse(503, 'A transcrição ainda não está configurada no servidor.');
    }

    const { refusal } = await authorizeAiRequest(request, context, 0);

    if (refusal) {
      return refusal;
    }

    try {
      return { status: 200, jsonBody: { text: await transcribe(audio, apiKey, readLanguage(request)) } };
    } catch (error) {
      await logError(context, 'Failed to transcribe.', error);
      return error.status === 429
        ? errorResponse(429, 'Muitos áudios ao mesmo tempo, ou o limite gratuito acabou. Tente daqui a alguns minutos ou amanhã.')
        : errorResponse(502, 'Não foi possível transcrever agora. Tente novamente em instantes.');
    }
  },
});
