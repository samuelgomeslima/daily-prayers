const GROQ_URL = 'https://api.groq.com/openai/v1';
const DEFAULT_CHAT_MODEL = 'openai/gpt-oss-120b';
const TIMEOUT_MS = 30000;

/** Sends one request to Groq. Throws an error with `status` when Groq refuses. */
async function callGroq(path, { apiKey, headers, body, timeout = TIMEOUT_MS }) {
  const response = await fetch(`${GROQ_URL}/${path}`, {
    method: 'POST',
    headers: { ...headers, Authorization: `Bearer ${apiKey}` },
    body,
    signal: AbortSignal.timeout(timeout),
  });

  if (!response.ok) {
    const error = new Error(`Groq answered ${response.status}: ${(await response.text()).slice(0, 500)}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

/** Asks the chat model and returns the text of its answer. */
async function chat({ timeout, ...options }, apiKey) {
  const payload = await callGroq('chat/completions', {
    apiKey,
    timeout,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL?.trim() || DEFAULT_CHAT_MODEL,
      reasoning_effort: 'low',
      include_reasoning: false,
      ...options,
    }),
  });
  const answer = payload.choices?.[0]?.message?.content;

  if (typeof answer !== 'string' || !answer.trim()) {
    throw new Error('Groq sent an empty answer.');
  }

  return answer;
}

module.exports = { callGroq, chat };
