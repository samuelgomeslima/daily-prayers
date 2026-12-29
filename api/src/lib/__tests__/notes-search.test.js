const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { MAX_TERMS, buildMessages, parseTerms } = require('../notes-search');

describe('parseTerms', () => {
  it('reads the words whatever marks surround them, without repeating', () => {
    assert.deepEqual(parseTerms('Paciência, calma,\n- "esperar"; calma, 3. raiva.'), [
      'paciência',
      'calma',
      'esperar',
      'raiva',
    ]);
  });

  it('leaves out sentences and keeps to the limit', () => {
    assert.deepEqual(parseTerms('Aqui estão as palavras pedidas.'), []);
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    const many = [...letters].flatMap((first) => [...'aeiou'].map((second) => `${first}${second}la`));
    assert.equal(parseTerms(many.join(', ')).length, MAX_TERMS);
  });
});

describe('buildMessages', () => {
  it('sends the search and nothing else of the person', () => {
    const [, user] = buildMessages('paciência');
    assert.equal(user.content, 'Busca: paciência');
  });
});
