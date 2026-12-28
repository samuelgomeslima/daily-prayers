const { query } = require('./neon-client');
const { getUserFromRequest } = require('./auth-utils');

const DEFAULT_USER_DAILY_LIMIT = 50;
const DEFAULT_GLOBAL_DAILY_LIMIT = 500;

function readLimit(name, fallback) {
  const parsed = Number.parseInt(process.env[name] ?? '', 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function deny(status, code, message) {
  return { status, jsonBody: { error: { code, message } } };
}

// Counts one request, unless the user or the whole app already reached today's limit.
// Refused requests are not counted, so one user cannot use up everyone's allowance.
async function consumeDailyQuota(userId) {
  const { rows } = await query(
    `INSERT INTO ai_usage AS usage (user_id, usage_date, request_count)
     SELECT $1::uuid, CURRENT_DATE, 1
     WHERE $2::int > 0
       AND (SELECT COALESCE(SUM(request_count), 0) FROM ai_usage WHERE usage_date = CURRENT_DATE) < $3::int
     ON CONFLICT (user_id, usage_date)
     DO UPDATE SET request_count = usage.request_count + 1
     WHERE usage.request_count < $2::int
     RETURNING request_count`,
    [
      userId,
      readLimit('AI_USER_DAILY_LIMIT', DEFAULT_USER_DAILY_LIMIT),
      readLimit('AI_GLOBAL_DAILY_LIMIT', DEFAULT_GLOBAL_DAILY_LIMIT),
    ]
  );

  return rows.length > 0;
}

/**
 * Identifies the signed-in user. Returns `{ user }`, or `{ response }` when the request
 * must stop. Fails closed: without a working database, nobody reaches the AI provider.
 */
async function requireUser(request, context) {
  try {
    const user = await getUserFromRequest(request);

    return user
      ? { user }
      : { response: deny(401, 'unauthorized', 'Entre na sua conta para usar os assistentes de IA.') };
  } catch (error) {
    context.error('Failed to verify the session for an AI request.', error);
    return {
      response: deny(503, 'auth_unavailable', 'Não foi possível verificar sua conta agora. Tente novamente em instantes.'),
    };
  }
}

/** Counts the request. Returns a response when it must stop, or null to go on. */
async function enforceDailyQuota(user, context) {
  try {
    if (await consumeDailyQuota(user.id)) {
      return null;
    }

    return deny(429, 'daily_limit', 'O limite diário de perguntas foi atingido. Tente novamente amanhã.');
  } catch (error) {
    context.error('Failed to record AI usage.', error);
    return deny(503, 'quota_unavailable', 'Não foi possível processar sua pergunta agora. Tente novamente em instantes.');
  }
}

module.exports = { requireUser, enforceDailyQuota };
