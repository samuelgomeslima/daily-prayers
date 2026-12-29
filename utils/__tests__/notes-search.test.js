const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { searchNotes } = require('../notes-search');

const notes = [
  { id: 'filhos', title: 'Noite difícil', content: 'Fiquei irritado com as crianças e gritei. Preciso esperar mais.' },
  { id: 'fila', title: '', content: 'Consegui manter a calma na fila do banco.' },
  { id: 'paciencia', title: 'Paciência', content: 'Santa Teresa: a paciência tudo alcança.' },
  { id: 'viagem', title: 'Viagem', content: 'Comprar passagens para Aparecida.' },
];
const related = ['paciência', 'paciente', 'calma', 'acalmar', 'esperar', 'irritação', 'irritar', 'gritar', 'raiva'];
const idsOf = (results) => results.map(({ note }) => note.id);

describe('searchNotes', () => {
  it('finds notes on the subject that do not use its word', () => {
    const results = searchNotes(notes, 'o que anotei sobre paciência?', related);
    assert.deepEqual(idsOf(results).sort(), ['fila', 'filhos', 'paciencia']);
    assert.deepEqual(results.find(({ note }) => note.id === 'filhos').words.sort(), ['esperar', 'gritei', 'irritado']);
  });

  it('puts the word of the search ahead of a single related one', () => {
    const ids = idsOf(searchNotes(notes, 'paciência', related));
    assert.ok(ids.indexOf('paciencia') < ids.indexOf('fila'));
  });

  it('works with the words of the search alone, in any form and without accents', () => {
    assert.deepEqual(idsOf(searchNotes(notes, 'paciencia', [])), ['paciencia']);
    assert.deepEqual(idsOf(searchNotes(notes, 'quando gritar?', [])), ['filhos']);
  });

  it('finds nothing with common words or an empty list', () => {
    assert.deepEqual(searchNotes(notes, 'o que eu anotei sobre isso?', []), []);
    assert.deepEqual(searchNotes([], 'paciência', related), []);
  });

  it('brings the forms of a word together', () => {
    for (const [query, content] of [
      ['oração', 'Minhas orações da manhã'],
      ['rezar', 'Rezei o terço'],
      ['homem', 'Os homens da paróquia'],
      ['perdoar', 'Ele me perdoou'],
      ['medo', 'Tantos medos'],
    ]) {
      assert.equal(searchNotes([{ title: '', content }], query, []).length, 1, query);
    }
  });

  it('brings the forms of a word together in English and in Italian', () => {
    const find = (content, query, language) =>
      searchNotes([{ title: '', content }], query, [], language).length;
    for (const [content, query] of [
      ['I prayed with the children', 'praying'],
      ['A peaceful morning', 'peace'],
      ['So much happiness', 'happy'],
    ]) {
      assert.equal(find(content, query, 'en-US'), 1, query);
    }
    for (const [content, query] of [
      ['Ho pregato con i figli', 'pregare'],
      ['Sono grata a Dio', 'grato'],
    ]) {
      assert.equal(find(content, query, 'it-IT'), 1, query);
    }
    assert.equal(find('The weather', 'what did I write about the rosary?', 'en-US'), 0);
  });
});
