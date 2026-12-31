// Public values, the same ones the app ships in utils/supabase.ts.
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://chzlmjsqkfjywnwoakzh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_whcaj0FhRedFo2vzcI8sKA_x6AB-1cc';

const TIMEOUT_MS = 10000;

function deny(status, code, message) {
  return { status, jsonBody: { error: { code, message } } };
}

const signInRequired = () =>
  deny(401, 'unauthorized', 'Entre na sua conta para usar os recursos de IA.');

/**
 * Checks the session and counts one request against the limits, which live in the database.
 * "chatCalls" is how many times the chat model will be asked, 0 for audio. Returns { model }, with
 * the model to ask, or { refusal }, with the response that must be sent instead. Call it last,
 * right before the request to Groq. Fails closed: when in doubt, nobody reaches the AI.
 *
 * The session comes in X-Session-Token because Azure Static Web Apps replaces the
 * Authorization header on its way to the managed functions.
 */
async function authorizeAiRequest(request, context, chatCalls = 1) {
  const token = request.headers.get('x-session-token');

  if (!token) {
    return { refusal: signInRequired() };
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/consume_ai_request`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_chat_calls: chatCalls }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (response.status === 401 || response.status === 403) {
      return { refusal: signInRequired() };
    }

    const answer = response.ok ? await response.json() : null;

    if (answer?.allowed === true && (chatCalls === 0 || answer.model)) {
      return { model: answer.model };
    }

    if (answer?.allowed === false) {
      return { refusal: deny(429, 'daily_limit', 'O limite de uso da IA foi atingido. Tente novamente amanhã.') };
    }

    context.error('Unexpected answer from consume_ai_request.', response.status);
  } catch (error) {
    context.error('Failed to check the session and the daily quota.', error);
  }

  return { refusal: deny(503, 'auth_unavailable', 'Não foi possível verificar sua conta agora. Tente novamente em instantes.') };
}

module.exports = { authorizeAiRequest };
