const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { logError } = require('../error-report');
const { summarizeError } = require('../error-summary');

const SECRET = 'my secret note';

function errorOf(run) {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error('It did not fail.');
}

describe('summarizeError', () => {
  it('never repeats the text of a message', () => {
    const errors = [
      errorOf(() => JSON.parse(SECRET)),
      errorOf(() => new Map([SECRET])),
      errorOf(() => 'x' in SECRET),
      errorOf(() => Object.defineProperty(SECRET, 'x', {})),
      Object.assign(new Error(`Groq answered 400: ${SECRET}`), { status: 400 }),
      { name: SECRET, code: SECRET, status: SECRET, message: SECRET, details: SECRET, hint: SECRET },
      { code: '22P02', message: `invalid input syntax for type uuid: "${SECRET}"` },
      new Error(`first line\n${SECRET}\n    at ${SECRET}`),
      SECRET,
      { message: `${SECRET} is not a function` },
      { message: 'ana@example.com is not defined' },
    ];

    for (const error of errors) {
      assert.doesNotMatch(summarizeError(error), /secret|note|example/, String(error?.message));
    }
  });

  it('keeps the type, the codes and the position', () => {
    assert.match(
      summarizeError(Object.assign(new Error(SECRET), { status: 429 })),
      /^Error, status 429, error-report\.test\.js:\d+:\d+$/,
    );
    assert.equal(summarizeError({ code: '42501', message: SECRET }), 'code 42501');
    assert.equal(summarizeError({ code: 'PGRST116' }), 'code PGRST116');
    assert.match(
      summarizeError(Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNREFUSED' } })),
      /^TypeError, code ECONNREFUSED, /,
    );
    assert.equal(summarizeError(500), 'status 500');
    assert.equal(summarizeError(null), '');
  });

  it('keeps the messages that only quote the code', () => {
    const rows = undefined;
    assert.match(
      summarizeError(errorOf(() => rows.length)),
      /^TypeError, Cannot read properties of undefined \(reading 'length'\), /,
    );
    assert.equal(
      summarizeError({ message: 'Minified React error #418; visit https://react.dev/errors/418?args[]=x' }),
      'Minified React error #418',
    );
  });

  it('reads the stack of Safari and Firefox', () => {
    const stack = 'render@https://site.example/_expo/static/js/web/entry-0a1b.js:12:345\n@https://x/y.js:1:2';
    assert.equal(summarizeError({ name: 'TypeError', stack }), 'TypeError, entry-0a1b.js:12:345');
  });
});

describe('logError', () => {
  const originalFetch = global.fetch;
  const contextWith = (log) => ({
    functionName: 'doctrine',
    error: (...args) => log.push(['error', ...args]),
    warn: (...args) => log.push(['warn', ...args]),
  });

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.AZURE_FUNCTIONS_ENVIRONMENT;
  });

  it('logs the whole error and records the summary', async () => {
    const calls = [];
    const log = [];
    const error = Object.assign(new Error(SECRET), { status: 502 });
    global.fetch = async (url, options) => {
      calls.push({ url, body: JSON.parse(options.body) });
      return new Response('true');
    };

    await logError(contextWith(log), 'Failed to answer.', error);

    assert.deepEqual(log, [['error', 'Failed to answer.', error]]);
    assert.match(calls[0].url, /\/rest\/v1\/rpc\/report_error$/);
    assert.equal(calls[0].body.p_source, 'servidor');
    assert.equal(calls[0].body.p_place, 'doctrine');
    assert.match(calls[0].body.p_message, /^Failed to answer\. Error, status 502, /);
    assert.doesNotMatch(calls[0].body.p_message, /secret/);
  });

  it('does not fail when the database is unreachable or refuses', async () => {
    const log = [];
    global.fetch = async () => {
      throw new TypeError('fetch failed');
    };
    await logError(contextWith(log), 'Failed.', null);
    global.fetch = async () => new Response('{}', { status: 404 });
    await logError(contextWith(log), 'Failed.', null);
    assert.equal(log.filter(([level]) => level === 'warn').length, 2);
  });

  it('records nothing on the computer of who develops the app', async () => {
    process.env.AZURE_FUNCTIONS_ENVIRONMENT = 'Development';
    global.fetch = async () => assert.fail('It must not reach the database.');
    await logError(contextWith([]), 'Failed.', null);
  });
});
