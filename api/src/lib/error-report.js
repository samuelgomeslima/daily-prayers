const { summarizeError } = require('./error-summary');
const { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } = require('./supabase');

// Someone is waiting for the answer of the function.
const TIMEOUT_MS = 3000;

/**
 * Writes an error to monitoring.app_errors. "label" must be a text written in the code, never
 * something that came with the request. It never throws. Wait for it before answering, because
 * Azure may stop the function right after the answer.
 */
async function reportError(context, label, error) {
  // Azure Functions Core Tools sets this on the computer of who develops the app.
  if (process.env.AZURE_FUNCTIONS_ENVIRONMENT === 'Development') {
    return;
  }

  const summary = summarizeError(error);

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/report_error`, {
      method: 'POST',
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        p_source: 'servidor',
        p_place: context.functionName || 'api',
        p_message: summary ? `${label} ${summary}` : label,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      context.warn('The error was not recorded.', response.status);
    }
  } catch (failure) {
    context.warn('The error was not recorded.', failure);
  }
}

/** For errors that the function deals with: the whole error in the logs, the summary in the table. */
async function logError(context, label, error) {
  context.error(label, error);
  await reportError(context, label, error);
}

module.exports = { logError, reportError };
