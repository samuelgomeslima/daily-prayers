// Public values, the same ones the app ships in utils/supabase.ts.
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://chzlmjsqkfjywnwoakzh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_whcaj0FhRedFo2vzcI8sKA_x6AB-1cc';

const TIMEOUT_MS = 10000;

/** Calls a function of the database without a session. Throws when it does not answer. */
async function callDatabase(name, values) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`${name} answered ${response.status}`);
  }

  return response.json();
}

module.exports = { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, TIMEOUT_MS, callDatabase };
