const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { authorizeAiRequest } = require('../ai-access');

const context = { error() {}, warn() {} };
const requestWith = (headers) => ({ headers: new Headers(headers) });

describe('authorizeAiRequest', () => {
  const originalFetch = global.fetch;
  let calls;

  const databaseAnswers = (status, body) => {
    calls = [];
    global.fetch = async (url, options) => {
      calls.push({ url, options });
      return new Response(JSON.stringify(body), { status });
    };
  };

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('refuses a request without a session and never reaches the database', async () => {
    databaseAnswers(200, { allowed: true, model: 'm' });
    // Azure fills Authorization with its own token, so it must not count as a session.
    const { refusal } = await authorizeAiRequest(requestWith({ Authorization: 'Bearer azure' }), context);
    assert.equal(refusal.status, 401);
    assert.equal(calls.length, 0);
  });

  it('counts the request as the signed-in user', async () => {
    databaseAnswers(200, { allowed: true, model: 'openai/gpt-oss-20b' });
    const access = await authorizeAiRequest(requestWith({ 'X-Session-Token': 'jwt' }), context, 3);
    assert.deepEqual(access, { model: 'openai/gpt-oss-20b' });
    assert.match(calls[0].url, /\/rest\/v1\/rpc\/consume_ai_request$/);
    assert.equal(calls[0].options.body, '{"p_chat_calls":3}');
    assert.equal(calls[0].options.headers.Authorization, 'Bearer jwt');
  });

  it('needs no chat model for audio', async () => {
    databaseAnswers(200, { allowed: true, model: null });
    const { refusal } = await authorizeAiRequest(requestWith({ 'X-Session-Token': 'jwt' }), context, 0);
    assert.equal(refusal, undefined);
  });

  for (const [status, body, expected] of [
    [401, { message: 'JWT expired' }, 401],
    [403, { code: '42501' }, 401],
    [200, { allowed: false }, 429],
    [200, { allowed: true, model: null }, 503],
    [200, null, 503],
    [500, {}, 503],
  ]) {
    it(`answers ${expected} when the database says ${status} ${JSON.stringify(body)}`, async () => {
      databaseAnswers(status, body);
      const { refusal } = await authorizeAiRequest(requestWith({ 'X-Session-Token': 'jwt' }), context);
      assert.equal(refusal.status, expected);
    });
  }

  it('fails closed when the database is unreachable', async () => {
    global.fetch = async () => {
      throw new TypeError('fetch failed');
    };
    const { refusal } = await authorizeAiRequest(requestWith({ 'X-Session-Token': 'jwt' }), context);
    assert.equal(refusal.status, 503);
  });
});
