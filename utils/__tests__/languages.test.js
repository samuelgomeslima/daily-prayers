const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { loadTs } = require('./load-ts');

const languages = loadTs('utils/languages.ts');
const { prayersIn } = loadTs('constants/prayers.ts');
const { createChaplets, createMysterySetSequence } = loadTs('constants/rosary-sequences.ts');
const { ROSARY_MYSTERY_SETS } = loadTs('constants/rosary.ts');
const { SUGGESTED_PRACTICES } = loadTs('constants/life-plan.ts');
const { translate } = loadTs('utils/i18n.ts');
const { chapletOfPractice } = loadTs('utils/rosary-counters.ts');

const CODES = languages.LANGUAGES.map(({ value }) => value);

describe('chooseLanguage', () => {
  for (const [preferred, expected] of [
    [['pt-PT', 'en-US'], 'pt-BR'],
    [['en-GB'], 'en-US'],
    [['it'], 'it-IT'],
    [['fr-FR', 'it-IT'], 'it-IT'],
    [['fr-FR'], 'en-US'],
    [[], 'pt-BR'],
  ]) {
    it(`${preferred.join(', ') || 'nothing'}: ${expected}`, () =>
      assert.equal(languages.chooseLanguage(preferred), expected));
  }
});

it('writes the dates of each language', () => {
  const written = (format) => CODES.map((code) => format('2026-12-28', code));
  assert.deepEqual(written(languages.formatDay), [
    'seg., 28 de dezembro', 'Mon, December 28', 'lun 28 dicembre',
  ]);
  assert.deepEqual(written(languages.formatLongDay), [
    'Segunda-feira, 28 de dezembro', 'Monday, December 28', 'Lunedì 28 dicembre',
  ]);
  assert.deepEqual(written(languages.formatDate), ['28/12/2026', '12/28/2026', '28/12/2026']);
  assert.deepEqual(written(languages.formatFullDate), [
    '28 de dezembro de 2026', 'December 28, 2026', '28 dicembre 2026',
  ]);
});

for (const language of CODES) {
  describe(`prayers in ${language}`, () => {
    const ids = prayersIn('pt-BR').map(({ id }) => id);

    it('has every prayer, with its text', () => {
      assert.deepEqual(prayersIn(language).map(({ id }) => id), ids);
      for (const { title, text, latin } of prayersIn(language)) {
        assert.ok(title && text && latin !== '');
      }
    });

    it('gives each bead of the chaplets a prayer that exists', () => {
      const sequences = [
        ...createChaplets(language),
        ...ROSARY_MYSTERY_SETS.map((set) => createMysterySetSequence(set, language)),
      ];
      for (const { prayer } of sequences.flatMap(({ sections }) => sections.flatMap(({ beads }) => beads))) {
        assert.ok(!prayer || ids.includes(prayer), prayer);
      }
    });

    it('recognizes the chaplets among the suggested practices', () => {
      const asked = SUGGESTED_PRACTICES.map(({ title }) => chapletOfPractice(translate(language, title)));
      assert.deepEqual(asked.filter(Boolean), ['today', 'divine-mercy-chaplet', 'dominican-rosary']);
    });
  });
}
