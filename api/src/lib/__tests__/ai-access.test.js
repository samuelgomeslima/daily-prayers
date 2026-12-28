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
    databaseAnswers(200, true);
    // Azure fills Authorization with its own token, so it must not count as a session.
    const refusal = await authorizeAiRequest(requestWith({ Authorization: 'Bearer azure' }), context);
    assert.equal(refusal.status, 401);
    assert.equal(calls.length, 0);
  });

  it('counts the request as the signed-in user', async () => {
    databaseAnswers(200, true);
    assert.equal(await authorizeAiRequest(requestWith({ 'X-Session-Token': 'jwt' }), context), null);
    assert.match(calls[0].url, /\/rest\/v1\/rpc\/consume_ai_quota$/);
    assert.equal(calls[0].options.headers.Authorization, 'Bearer jwt');
  });

  for (const [status, body, expected] of [
    [401, { message: 'JWT expired' }, 401],
    [403, { code: '42501' }, 401],
    [200, false, 429],
    [200, null, 503],
    [500, {}, 503],
  ]) {
    it(`answers ${expected} when the database says ${status} ${JSON.stringify(body)}`, async () => {
      databaseAnswers(status, body);
      const refusal = await authorizeAiRequest(requestWith({ 'X-Session-Token': 'jwt' }), context);
      assert.equal(refusal.status, expected);
    });
  }

  it('fails closed when the database is unreachable', async () => {
    global.fetch = async () => {
      throw new TypeError('fetch failed');
    };
    const refusal = await authorizeAiRequest(requestWith({ 'X-Session-Token': 'jwt' }), context);
    assert.equal(refusal.status, 503);
  });
});
