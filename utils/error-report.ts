import { summarizeError } from '@/api/src/lib/error-summary';

import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './supabase-project';

/** One device must not use up the daily limit of everyone. */
const MAX_REPORTS = 10;

/** Without internet there is nothing wrong with the app. */
const NO_CONNECTION = /failed to fetch|load failed|networkerror|network request failed|fetch failed/i;

const reported = new Set<string>();
let screen = '/';

/** The file names of the route, which never have what somebody typed in the address. */
export function setReportedScreen(segments: readonly string[]) {
  screen = `/${segments.filter((segment) => !segment.startsWith('(')).join('/')}`;
}

function canReport() {
  // The pages built ahead and the tests run in Node, which has no window.
  if (typeof window === 'undefined' || (typeof __DEV__ !== 'undefined' && __DEV__)) {
    return false;
  }

  return !['localhost', '127.0.0.1'].includes(window.location?.hostname);
}

/**
 * Writes an error to monitoring.app_errors. "label" must be a text written in the code. Of the
 * error, only what summarizeError() lets through goes out.
 */
export function reportError(label: string, error: unknown) {
  const text = (error as { message?: unknown } | null)?.message;

  if (!canReport() || (typeof text === 'string' && NO_CONNECTION.test(text))) {
    return;
  }

  const message = [label, summarizeError(error)].filter(Boolean).join(' ');
  const key = `${screen} ${message}`;

  if (reported.has(key) || reported.size >= MAX_REPORTS) {
    return;
  }

  reported.add(key);
  // Without the session: the report does not say whose it is.
  fetch(`${SUPABASE_URL}/rest/v1/rpc/report_error`, {
    method: 'POST',
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_source: 'tela', p_place: screen, p_message: message }),
  }).catch(() => undefined);
}

/** For the failures that the app deals with. The whole error stays in the console of the device. */
export function logFailure(label: string, error: unknown) {
  console.warn(label, error);
  reportError(label, error);
}
