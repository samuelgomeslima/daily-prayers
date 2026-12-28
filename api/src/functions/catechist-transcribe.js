const { app } = require('@azure/functions');

const { requireUser, enforceDailyQuota } = require('../lib/ai-access');
const { resolveTranscribeModel } = require('../lib/models');

const OPENAI_URL = 'https://api.openai.com/v1/audio/transcriptions';
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

function errorResponse(status, message) {
  return { status, jsonBody: { error: { message } } };
}

app.http('catechistTranscribe', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'catechist-transcribe',
  handler: async (request, context) => {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      context.warn('Missing OPENAI_API_KEY environment variable.');
      return errorResponse(503, 'A IA não está configurada no servidor.');
    }

    const { user, response: refusal } = await requireUser(request, context);

    if (refusal) {
      return refusal;
    }

    let audio;

    try {
      audio = (await request.formData()).get('file');
    } catch (error) {
      context.warn('Failed to read the transcription payload.', error);
    }

    if (!audio || typeof audio === 'string' || audio.size === 0) {
      return errorResponse(400, 'Envie o áudio no campo "file", como multipart/form-data.');
    }

    if (audio.size > MAX_AUDIO_BYTES) {
      return errorResponse(413, 'O áudio deve ter no máximo 10 MB.');
    }

    const quotaRefusal = await enforceDailyQuota(user, context);

    if (quotaRefusal) {
      return quotaRefusal;
    }

    // Rebuild the form so the client cannot choose the model or other paid options.
    const form = new FormData();
    form.append('file', new Blob([await audio.arrayBuffer()], { type: audio.type }), audio.name || 'audio');
    form.append('model', resolveTranscribeModel());

    try {
      const response = await fetch(OPENAI_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: form,
      });

      const data = await response.json();

      if (!response.ok) {
        context.error('OpenAI transcription failed.', response.status, data);
        return errorResponse(502, 'Não foi possível transcrever o áudio agora.');
      }

      return { status: 200, jsonBody: data };
    } catch (error) {
      context.error('Unexpected error calling OpenAI transcription.', error);
      return errorResponse(502, 'Não foi possível transcrever o áudio agora.');
    }
  },
});
