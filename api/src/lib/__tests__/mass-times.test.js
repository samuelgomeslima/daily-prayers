const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { createMassTimesLoader, parseConfessions, parseMasses, parseWeekdays } = require('../mass-times.js');

const page = (...lines) => `<html><style>p{}</style><body>${lines.map((line) => `<p><span>${line}</span></p>`).join('\n')}</body></html>`;
const DAYS = ['DOMINGO', 'SEGUNDA-FEIRA', 'TERÇA-FEIRA', 'QUARTA-FEIRA', 'QUINTA-FEIRA', 'SEXTA-FEIRA', 'SÁBADO'];

function place(name, address, ...schedule) {
  return `<h6>${name}</h6>${page(`Endereço: ${address}`, 'Telefone: (31) 3333-0000', 'Confissões:&nbsp;', ...schedule)}`;
}

const fullMassPage = page(
  'Site atualizado em 27/08/2026',
  ...DAYS.flatMap((day) => [day, '07h', ...[1, 2, 3, 4, 5].map((n) => `Igreja ${n} (Centro)`)])
);
const fullConfessionPage = Array.from({ length: 10 }, (_, n) =>
  place(`Igreja ${n}`, 'Rua A, 1 - Centro, Belo Horizonte - MG, 30000-000', 'Sábado - 9h')
).join('');

describe('parseMasses', () => {
  it('reads days, times, neighborhoods and notes', () => {
    const { masses, updatedAt } = parseMasses(
      page(
        'Domingo',
        'Site atualizado em 27/08/2026',
        'SEGUNDA-FEIRA',
        '06h',
        'Par&oacute;quia Santa Rita (Bairro S&atilde;o Pedro)',
        '7h10:',
        'Capela do Rosário (Centro) [Fechada para reforma]',
        'Segunda',
        'SABE DE ALGUM HORÁRIO?',
        'Clique no botão'
      )
    );

    assert.equal(updatedAt, '2026-08-27');
    assert.deepEqual(masses, [
      { day: 1, time: '06:00', name: 'Paróquia Santa Rita', neighborhood: 'São Pedro', notes: [] },
      { day: 1, time: '07:10', name: 'Capela do Rosário', neighborhood: 'Centro', notes: ['Fechada para reforma'] },
    ]);
  });

  it('keeps landmarks and monthly restrictions as notes, not neighborhoods', () => {
    const { masses } = parseMasses(
      page('SEXTA-FEIRA', '19h', '*Paróquia Rainha (Apenas na primeira sexta-feira do mês)', 'Capela (ao lado da PUC)')
    );

    assert.deepEqual(masses.map((mass) => [mass.neighborhood, mass.notes]), [
      [null, ['Apenas na primeira sexta-feira do mês']],
      [null, ['ao lado da PUC']],
    ]);
  });

  it('expands monthly sections and marks Sunday liturgy on Saturday', () => {
    const { masses, notices } = parseMasses(
      page(
        'SÁBADO',
        'Liturgia de Domingo:',
        '17h',
        'Igreja A (Centro)',
        '*Os primeiros sábados na RIB não tem Missa na Capela',
        'Missas primeiro sábado do mês:',
        'Igreja B (Floresta): 5h30 e 19h (missa e adoração)',
        'Igreja C'
      )
    );

    assert.deepEqual(masses.map(({ time, name, notes }) => [time, name, notes]), [
      ['17:00', 'Igreja A', ['Liturgia de Domingo']],
      ['05:30', 'Igreja B', ['Primeiro sábado do mês', 'missa e adoração']],
      ['19:00', 'Igreja B', ['Primeiro sábado do mês', 'missa e adoração']],
      [null, 'Igreja C', ['Primeiro sábado do mês']],
    ]);
    assert.deepEqual(notices, [{ day: 6, text: 'Os primeiros sábados na RIB não tem Missa na Capela' }]);
  });
});

describe('parseConfessions', () => {
  it('reads address, phone, days and the original text', () => {
    const { confessions } = parseConfessions(
      place('Igreja A', 'R. X, 29 - Ouro Preto, Belo Horizonte - MG, 31340-190', 'Terça a sexta-feira - 17h30 às 19h')
    );

    assert.deepEqual(confessions, [
      {
        name: 'Igreja A',
        address: 'R. X, 29 - Ouro Preto, Belo Horizonte - MG, 31340-190',
        neighborhood: 'Ouro Preto',
        city: 'Belo Horizonte',
        phone: '(31) 3333-0000',
        days: [2, 3, 4, 5],
        schedule: ['Terça a sexta-feira - 17h30 às 19h'],
      },
    ]);
  });

  it('leaves days open when confessions follow every mass', () => {
    const { confessions } = parseConfessions(
      place('Igreja A', 'R. X, 1 - Centro, Belo Horizonte - MG', 'Terça-feira - 15h', 'Meia hora antes das missas')
    );

    assert.equal(confessions[0].days, null);
  });
});

describe('parseWeekdays', () => {
  it('handles lists, ranges and plurals', () => {
    assert.deepEqual([...parseWeekdays('Segunda, terça e quinta-feira')].sort(), [1, 2, 4]);
    assert.deepEqual([...parseWeekdays('Terça-feira aos sábados - 9:00')].sort(), [2, 3, 4, 5, 6]);
    assert.deepEqual([...parseWeekdays('Sextas-feiras: 9h às 10h30')], [5]);
  });
});

describe('booking deadlines', () => {
  it('are not confession days', () => {
    assert.deepEqual([...parseWeekdays('ligar até quinta-feira para agendar para sexta-feira')], [5]);
  });
});

describe('createMassTimesLoader', () => {
  const respond = (body, ok = true) => ({ ok, status: ok ? 200 : 500, text: async () => body });
  const goodFetch = async (url) => respond(url.includes('confissoes') ? fullConfessionPage : fullMassPage);

  it('reuses the copy, then serves it stale when the site fails', async () => {
    let time = 0;
    let calls = 0;
    let isDown = false;
    const errors = [];
    const load = createMassTimesLoader({
      now: () => time,
      onError: (error) => errors.push(error),
      fetchImpl: async (url) => {
        calls += 1;
        return isDown ? respond('', false) : goodFetch(url);
      },
    });

    const [first, second] = await Promise.all([load(), load()]);
    assert.equal(first, second);
    assert.equal(calls, 2);
    assert.equal(first.masses.length, 35);

    await load();
    assert.equal(calls, 2);

    isDown = true;
    time = 13 * 60 * 60 * 1000;
    assert.equal(await load(), first);
    assert.equal(errors.length, 1);
  });

  it('rejects a page it no longer understands', async () => {
    const load = createMassTimesLoader({ fetchImpl: async () => respond(page('Novo layout')) });
    await assert.rejects(load(), /Unexpected mass list layout/);
  });
});
