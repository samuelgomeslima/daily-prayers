const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('module');
const ts = require('typescript');

function load(name) {
  const filename = path.join(__dirname, '..', '..', name);
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const loaded = new Module(filename);
  loaded._compile(outputText, filename);
  return loaded.exports;
}

const { easterOf, getLiturgicalDay } = load('utils/liturgical-calendar.ts');
const { getPalette } = load('constants/theme.ts');

// Dates of the Brazilian calendar, from https://gcatholic.org/calendar/2027/BR-pt and other years.
const CELEBRATIONS = {
  '2025-01-12': 'Batismo do Senhor',
  '2025-06-29': 'São Pedro e São Paulo, apóstolos',
  '2025-08-17': 'Assunção de Nossa Senhora',
  '2025-11-01': 'Todos os Santos',
  '2025-11-02': 'Comemoração dos Fiéis Defuntos',
  '2025-11-09': 'Dedicação da Basílica do Latrão',
  '2025-12-28': 'Sagrada Família',
  '2026-12-28': 'Santos Inocentes, mártires',
  '2027-01-03': 'Epifania do Senhor',
  '2027-01-10': 'Batismo do Senhor',
  '2027-02-10': 'Quarta-feira de Cinzas',
  '2027-03-19': 'São José, esposo de Nossa Senhora',
  '2027-03-21': 'Domingo de Ramos',
  '2027-03-25': 'Quinta-feira Santa',
  '2027-03-28': 'Páscoa da Ressurreição',
  '2027-04-05': 'Anunciação do Senhor',
  '2027-05-09': 'Ascensão do Senhor',
  '2027-05-16': 'Pentecostes',
  '2027-05-27': 'Corpus Christi',
  '2027-06-04': 'Sagrado Coração de Jesus',
  '2027-07-04': 'São Pedro e São Paulo, apóstolos',
  '2027-07-16': 'Nossa Senhora do Carmo',
  '2027-08-15': 'Assunção de Nossa Senhora',
  '2027-11-07': 'Todos os Santos',
  '2027-11-21': 'Cristo Rei do Universo',
  '2027-12-26': 'Sagrada Família',
  '2028-01-02': 'Epifania do Senhor',
  '2028-03-20': 'São José, esposo de Nossa Senhora',
  '2028-08-20': 'Assunção de Nossa Senhora',
  '2028-11-05': 'Todos os Santos',
  '2028-12-31': 'Sagrada Família',
  '2030-06-30': 'São Pedro e São Paulo, apóstolos',
  '2030-12-08': 'Imaculada Conceição de Nossa Senhora',
  '2030-12-29': 'Sagrada Família',
};

describe('liturgical calendar', () => {
  it('finds Easter', () => {
    assert.deepEqual([2024, 2025, 2026, 2027, 2028, 2030].map(easterOf), [
      '2024-03-31',
      '2025-04-20',
      '2026-04-05',
      '2027-03-28',
      '2028-04-16',
      '2030-04-21',
    ]);
  });

  it('places the celebrations as in Brazil', () => {
    for (const [day, title] of Object.entries(CELEBRATIONS)) {
      assert.equal(getLiturgicalDay(day).celebration, title, day);
    }
  });

  it('leaves the usual dates free when a solemnity moves', () => {
    for (const day of ['2027-06-29', '2027-11-01', '2027-08-16', '2027-03-20', '2028-03-19']) {
      assert.equal(getLiturgicalDay(day).celebration, null, day);
    }
    // A feast gives way to a Sunday: Guadalupe falls on Gaudete Sunday in 2027.
    assert.equal(getLiturgicalDay('2027-12-12').celebration, 'Domingo Gaudete');
    // Saint Mark falls on a Sunday of Easter in 2027.
    assert.equal(getLiturgicalDay('2027-04-25').celebration, null);
  });

  it('follows the seasons and their colours', () => {
    const expected = {
      '2026-11-28': ['Tempo Comum', 'green'],
      '2026-11-29': ['Tempo do Advento', 'purple'],
      '2026-12-13': ['Tempo do Advento', 'rose'],
      '2026-12-24': ['Tempo do Advento', 'purple'],
      '2026-12-25': ['Tempo do Natal', 'white'],
      '2026-12-28': ['Tempo do Natal', 'red'],
      '2026-12-29': ['Tempo do Natal', 'white'],
      '2027-01-10': ['Tempo do Natal', 'white'],
      '2027-01-11': ['Tempo Comum', 'green'],
      '2027-02-09': ['Tempo Comum', 'green'],
      '2027-02-11': ['Tempo da Quaresma', 'purple'],
      '2027-03-07': ['Tempo da Quaresma', 'rose'],
      '2027-03-22': ['Semana Santa', 'purple'],
      '2027-03-26': ['Semana Santa', 'red'],
      '2027-03-30': ['Tempo Pascal', 'white'],
      '2027-05-16': ['Tempo Pascal', 'red'],
      '2027-05-17': ['Tempo Comum', 'green'],
      '2027-11-02': ['Tempo Comum', 'purple'],
    };

    for (const [day, [season, color]] of Object.entries(expected)) {
      const result = getLiturgicalDay(day);
      assert.deepEqual([result.season, result.color], [season, color], day);
    }
  });
});

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((index) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

describe('liturgical palettes', () => {
  it('keeps every text readable (WCAG AA) in light and dark', () => {
    const pairs = [
      ['text', 'background'],
      ['text', 'surfaceMuted'],
      ['textMuted', 'background'],
      ['textMuted', 'surface'],
      ['textMuted', 'surfaceMuted'],
      ['danger', 'surface'],
      ['tint', 'background'],
      ['tint', 'surface'],
      ['tint', 'surfaceMuted'],
      ['onTint', 'tint'],
      ['onHeader', 'header'],
      ['onHeaderMuted', 'header'],
      ['onHeaderSelected', 'headerSelected'],
    ];

    for (const scheme of ['light', 'dark']) {
      for (const color of ['green', 'purple', 'white', 'red', 'rose']) {
        const palette = getPalette(scheme, color);
        for (const [front, back] of pairs) {
          const ratio = contrast(palette[front], palette[back]);
          assert.ok(ratio >= 4.5, `${color} ${scheme}: ${front} on ${back} is ${ratio.toFixed(2)}`);
        }
      }
    }
  });
});
