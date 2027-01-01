const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');

const { loadTs } = require('./load-ts');

const { reportError, setReportedScreen } = loadTs('utils/error-report.ts');

describe('reportError', () => {
  const originalFetch = global.fetch;
  const sent = [];

  before(() => {
    global.fetch = async (_url, options) => {
      sent.push({ ...JSON.parse(options.body), headers: options.headers });
      return new Response('true');
    };
  });

  after(() => {
    global.fetch = originalFetch;
    delete global.window;
  });

  it('sends nothing from the pages built ahead nor from a local site', () => {
    reportError('Falhou.', null);
    global.window = { location: { hostname: 'localhost' } };
    reportError('Falhou.', null);
    assert.equal(sent.length, 0);
  });

  it('sends the screen and the summary, without the session, once for each error', () => {
    global.window = { location: { hostname: 'app.example' } };
    setReportedScreen(['(tabs)', '(me)', 'notes']);
    const error = { code: '42501', message: 'my secret note' };
    reportError('Falha ao salvar a anotação.', error);
    reportError('Falha ao salvar a anotação.', error);

    assert.equal(sent.length, 1);
    assert.equal(sent[0].p_source, 'tela');
    assert.equal(sent[0].p_place, '/notes');
    assert.equal(sent[0].p_message, 'Falha ao salvar a anotação. code 42501');
    assert.equal(sent[0].headers.Authorization, undefined);
  });

  it('ignores the lack of internet and stops after 10 errors', () => {
    reportError('Falhou.', new TypeError('Failed to fetch'));
    assert.equal(sent.length, 1);

    for (let index = 0; index < 20; index += 1) {
      reportError(`Falhou ${index}.`, null);
    }

    assert.equal(sent.length, 10);
  });
});
