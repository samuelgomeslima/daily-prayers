const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { buildPixCode, isReceiverReady } = require('../pix');

describe('pix', () => {
  it('builds the example of the Banco Central manual', () => {
    assert.equal(
      buildPixCode({
        key: '123e4567-e12b-12d1-a456-426655440000',
        name: 'Fulano de Tal',
        city: 'BRASILIA',
      }),
      '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000' +
        '5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D',
    );
  });

  it('removes accents and respects the longest name and city', () => {
    const code = buildPixCode({
      key: 'a@example.com',
      name: 'João da Conceição Albuquerque Neto',
      city: 'São José dos Campos',
    });
    assert.match(code, /5925Joao da Conceicao Albuque6015Sao Jose dos Ca6207/);
  });

  it('is ready only with the key, the name and the city', () => {
    const receiver = { key: 'a@example.com', name: 'Fulano', city: 'Brasilia' };
    assert.equal(isReceiverReady(receiver), true);
    for (const missing of ['key', 'name', 'city']) {
      assert.equal(isReceiverReady({ ...receiver, [missing]: ' ' }), false, missing);
    }
  });
});
