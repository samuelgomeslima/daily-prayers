import { ROSARY_MYSTERY_SETS, type MysterySet } from '@/constants/rosary';
import { translatorFor } from '@/utils/i18n';
import { type Language, SOURCE_LANGUAGE, type Translate } from '@/utils/languages';
import { DAILY_CHAPLET, FULL_ROSARY } from '@/utils/rosary-counters';

export type PrayerBead = {
  id: string;
  label: string;
  type: 'marker' | 'large' | 'small';
  /** The prayer to read, by its id in bilingual-prayers.ts. */
  prayer?: string;
  /** What to read at this bead, when it is not one of the app's prayers. */
  text?: string;
};

export type PrayerSection = {
  title: string;
  subtitle?: string;
  description?: string;
  beads: PrayerBead[];
};

export type PrayerSequence = {
  id: string;
  name: string;
  description: string;
  sections: PrayerSection[];
};

const createOpeningSection = (prefix: string, t: Translate): PrayerSection => ({
  title: t('Abertura — Método de São Luís Maria Grignion de Montfort'),
  description: t('Inicie com o Sinal da Cruz, invoque o Espírito Santo, ofereça o Rosário e reze o Credo, um Pai-Nosso e as três Ave-Marias pelas virtudes da fé, esperança e caridade.'),
  beads: [
    { id: `${prefix}-opening-cross`, label: t('Sinal da Cruz'), type: 'marker' },
    { id: `${prefix}-opening-come-holy-spirit`, label: t('Vinde, Espírito Santo'), prayer: 'vem-espirito-santo', type: 'marker' },
    { id: `${prefix}-opening-offering`, label: t('Oferecimento do Rosário'), type: 'marker' },
    { id: `${prefix}-opening-creed`, label: t('Credo dos Apóstolos'), prayer: 'credo', type: 'large' },
    { id: `${prefix}-opening-our-father`, label: t('Pai-Nosso'), prayer: 'pater-noster', type: 'large' },
    { id: `${prefix}-opening-hail-faith`, label: t('Ave-Maria (Fé)'), prayer: 'ave-maria', type: 'small' },
    { id: `${prefix}-opening-hail-hope`, label: t('Ave-Maria (Esperança)'), prayer: 'ave-maria', type: 'small' },
    { id: `${prefix}-opening-hail-charity`, label: t('Ave-Maria (Caridade)'), prayer: 'ave-maria', type: 'small' },
    { id: `${prefix}-opening-glory`, label: t('Glória ao Pai'), prayer: 'gloria-patri', type: 'marker' },
  ],
});

const createClosingSection = (prefix: string, t: Translate): PrayerSection => ({
  title: t('Conclusão — Consagração final de Montfort'),
  description: t('Finalize com a Salve Rainha, a oração de oferecimento recomendada por São Luís Maria e, se possível, a ladainha ou consagração final proposta por ele.'),
  beads: [
    { id: `${prefix}-closing-hail-holy-queen`, label: t('Salve Rainha'), prayer: 'salve-rainha', type: 'marker' },
    { id: `${prefix}-closing-final-offering`, label: t('Oração de oferecimento final'), type: 'marker' },
    { id: `${prefix}-closing-final-prayers`, label: t('Orações complementares'), type: 'marker' },
  ],
});

const createDecadeBeads = (baseId: string, meditation: string, t: Translate): PrayerBead[] => [
  { id: `${baseId}-meditation`, label: t('Meditação'), type: 'marker', text: meditation },
  { id: `${baseId}-our-father`, label: t('Pai-Nosso'), prayer: 'pater-noster', type: 'large' },
  ...Array.from({ length: 10 }, (_, beadIndex): PrayerBead => ({
    id: `${baseId}-hail-${beadIndex + 1}`,
    label: t('Ave-Maria {number}', { number: beadIndex + 1 }),
    prayer: 'ave-maria',
    type: 'small',
  })),
  { id: `${baseId}-glory`, label: t('Glória ao Pai'), prayer: 'gloria-patri', type: 'marker' },
];

const createMysterySections = (set: MysterySet, prefix: string, t: Translate) =>
  set.mysteries.map((mystery, index) => {
    const orderNumber = index + 1;
    return {
      title: t('{mysteries} — Mistério {number}', { mysteries: t(set.title), number: orderNumber }),
      subtitle: t(mystery.title),
      beads: createDecadeBeads(
        `${prefix}-${set.id}-mystery-${orderNumber}`,
        [
          t(mystery.meditation),
          t(mystery.offering),
          t('Fruto espiritual: {fruit}', { fruit: t(mystery.fruit) }),
        ].join('\n\n'),
        t,
      ),
    };
  });

const rosarySequence = (t: Translate): PrayerSequence => ({
  id: FULL_ROSARY,
  name: t('Santo Rosário'),
  description: t('Reze o rosário dominicano segundo o método de São Luís Maria Grignion de Montfort, com as meditações e oferecimentos próprios de cada mistério.'),
  sections: [
    createOpeningSection('rosary', t),
    ...ROSARY_MYSTERY_SETS.flatMap((set) => createMysterySections(set, 'rosary', t)),
    createClosingSection('rosary', t),
  ],
});

const buildMysterySetSequence = (set: MysterySet, t: Translate): PrayerSequence => ({
  id: `rosary-${set.id}`,
  name: t('Santo Terço — {mysteries}', { mysteries: t(set.title) }),
  description: t(
    'Reze o terço com os {mysteries}, propostos para {days}, seguindo o método de São Luís Maria Grignion de Montfort.',
    { mysteries: t(set.title), days: t(set.days) },
  ),
  sections: [
    createOpeningSection(`rosary-${set.id}`, t),
    ...createMysterySections(set, `set-${set.id}`, t),
    createClosingSection(`rosary-${set.id}`, t),
  ],
});

const mercySequence = (t: Translate): PrayerSequence => ({
  id: 'divine-mercy-chaplet',
  name: t('Terço da Misericórdia'),
  description: t('Use as contas do rosário para acompanhar as invocações da Divina Misericórdia.'),
  sections: [
    {
      title: t('Abertura'),
      description: t('Sinal da Cruz seguido de um Pai-Nosso, uma Ave-Maria e o Credo.'),
      beads: [
        { id: 'mercy-opening-cross', label: t('Sinal da Cruz'), type: 'marker' },
        { id: 'mercy-opening-our-father', label: t('Pai-Nosso'), prayer: 'pater-noster', type: 'large' },
        { id: 'mercy-opening-hail-mary', label: t('Ave-Maria'), prayer: 'ave-maria', type: 'small' },
        { id: 'mercy-opening-creed', label: t('Creio'), prayer: 'credo', type: 'large' },
      ],
    },
    ...Array.from({ length: 5 }, (_, index): PrayerSection => {
      const decadeNumber = index + 1;
      return {
        title: t('Dezena {number}', { number: decadeNumber }),
        description: t('No Pai-Nosso reze “Eterno Pai...” e nas dez contas pequenas repita “Pela sua dolorosa Paixão...”.'),
        beads: [
          {
            id: `mercy-decade-${decadeNumber}-eternal-father`,
            label: t('Eterno Pai'),
            type: 'large',
          },
          ...Array.from({ length: 10 }, (_, beadIndex): PrayerBead => ({
            id: `mercy-decade-${decadeNumber}-passion-${beadIndex + 1}`,
            label: t('Paixão {number}', { number: beadIndex + 1 }),
            type: 'small',
          })),
        ],
      };
    }),
    {
      title: t('Conclusão'),
      description: t('Finalize com “Santo Deus” (três vezes) e as orações opcionais.'),
      beads: [
        { id: 'mercy-closing-holy-god-1', label: t('Santo Deus 1'), type: 'marker' },
        { id: 'mercy-closing-holy-god-2', label: t('Santo Deus 2'), type: 'marker' },
        { id: 'mercy-closing-holy-god-3', label: t('Santo Deus 3'), type: 'marker' },
        { id: 'mercy-closing-final-prayer', label: t('Oração final'), type: 'marker' },
      ],
    },
  ],
});

const saintJosephSequence = (t: Translate): PrayerSequence => ({
  id: 'saint-joseph-chaplet',
  name: t('Terço de São José'),
  description: t('Recorde as virtudes do patrono da Igreja, pedindo sua intercessão paternal em cada conta.'),
  sections: [
    {
      title: t('Abertura'),
      description: t('Sinal da Cruz seguido de uma oração a São José e um Pai-Nosso.'),
      beads: [
        { id: 'joseph-opening-cross', label: t('Sinal da Cruz'), type: 'marker' },
        { id: 'joseph-opening-prayer', label: t('Oração a São José'), prayer: 'oracao-sao-jose', type: 'large' },
        { id: 'joseph-opening-our-father', label: t('Pai-Nosso'), prayer: 'pater-noster', type: 'large' },
      ],
    },
    ...Array.from({ length: 5 }, (_, index): PrayerSection => {
      const decadeNumber = index + 1;
      return {
        title: t('Dezena {number}', { number: decadeNumber }),
        description: t('No Pai-Nosso medite em São José e nas contas menores repita “São José, valei-nos!”.'),
        beads: [
          {
            id: `joseph-decade-${decadeNumber}-our-father`,
            label: t('Pai-Nosso'),
            prayer: 'pater-noster',
            type: 'large',
          },
          ...Array.from({ length: 10 }, (_, beadIndex): PrayerBead => ({
            id: `joseph-decade-${decadeNumber}-hail-${beadIndex + 1}`,
            label: t('São José {number}', { number: beadIndex + 1 }),
            type: 'small',
          })),
          {
            id: `joseph-decade-${decadeNumber}-glory`,
            label: t('Glória ao Pai'),
            prayer: 'gloria-patri',
            type: 'marker',
          },
        ],
      };
    }),
    {
      title: t('Conclusão'),
      description: t('Reze o Lembrai-vos de São José e agradeça pela proteção recebida.'),
      beads: [
        { id: 'joseph-closing-remember', label: t('Lembrai-vos'), type: 'marker' },
        { id: 'joseph-closing-final-prayer', label: t('Agradecimento final'), type: 'marker' },
      ],
    },
  ],
});

const immaculateHeartSequence = (t: Translate): PrayerSequence => ({
  id: 'immaculate-heart-chaplet',
  name: t('Terço do Imaculado Coração de Maria'),
  description: t('Consagre-se ao Imaculado Coração meditando sobre sua ternura materna e pedidos de reparação.'),
  sections: [
    {
      title: t('Abertura'),
      description: t('Inicie com o Sinal da Cruz, ato de consagração e um Pai-Nosso.'),
      beads: [
        { id: 'immaculate-opening-cross', label: t('Sinal da Cruz'), type: 'marker' },
        { id: 'immaculate-opening-consecration', label: t('Ato de Consagração'), type: 'large' },
        { id: 'immaculate-opening-our-father', label: t('Pai-Nosso'), prayer: 'pater-noster', type: 'large' },
      ],
    },
    ...Array.from({ length: 5 }, (_, index): PrayerSection => {
      const decadeNumber = index + 1;
      return {
        title: t('Dezena {number}', { number: decadeNumber }),
        description: t('Ofereça cada dezena em reparação ao Imaculado Coração rezando “Coração de Maria, intercedei por nós”.'),
        beads: [
          {
            id: `immaculate-decade-${decadeNumber}-our-father`,
            label: t('Pai-Nosso'),
            prayer: 'pater-noster',
            type: 'large',
          },
          ...Array.from({ length: 10 }, (_, beadIndex): PrayerBead => ({
            id: `immaculate-decade-${decadeNumber}-invocation-${beadIndex + 1}`,
            label: t('Intercedei {number}', { number: beadIndex + 1 }),
            type: 'small',
          })),
          {
            id: `immaculate-decade-${decadeNumber}-glory`,
            label: t('Glória ao Pai'),
            prayer: 'gloria-patri',
            type: 'marker',
          },
        ],
      };
    }),
    {
      title: t('Conclusão'),
      description: t('Finalize com o Magnificat e a oração do Ângelus opcional.'),
      beads: [
        { id: 'immaculate-closing-magnificat', label: t('Magnificat'), prayer: 'magnificat', type: 'marker' },
        { id: 'immaculate-closing-angelus', label: t('Ângelus'), prayer: 'angelus', type: 'marker' },
      ],
    },
  ],
});

const byzantineSequence = (t: Translate): PrayerSequence => ({
  id: 'byzantine-chaplet',
  name: t('Terço Bizantino (Chotki)'),
  description: t('Percorra a corda de oração com a Oração de Jesus, marcando cada invocação compassada.'),
  sections: [
    {
      title: t('Início'),
      description: t('Sinal da Cruz oriental e invocações à Santíssima Trindade.'),
      beads: [
        { id: 'byzantine-opening-cross', label: t('Sinal da Cruz'), type: 'marker' },
        { id: 'byzantine-opening-trisagion', label: t('Triságion'), type: 'large' },
      ],
    },
    ...Array.from({ length: 4 }, (_, segmentIndex): PrayerSection => {
      const segmentNumber = segmentIndex + 1;
      return {
        title: t('Série {number}', { number: segmentNumber }),
        description: t('Repita a Oração de Jesus em cada nó, mantendo o ritmo de respiração e a atenção no Nome.'),
        beads: [
          ...Array.from({ length: 25 }, (_, beadIndex): PrayerBead => ({
            id: `byzantine-series-${segmentNumber}-jesus-prayer-${beadIndex + 1}`,
            label: t('Oração de Jesus {number}', { number: beadIndex + 1 }),
            type: 'small',
          })),
        ],
      };
    }),
    {
      title: t('Conclusão'),
      description: t('Agradeça em silêncio e encerre com o Pai-Nosso e o Hino à Mãe de Deus.'),
      beads: [
        { id: 'byzantine-closing-our-father', label: t('Pai-Nosso'), prayer: 'pater-noster', type: 'large' },
        { id: 'byzantine-closing-theotokos', label: t('Hino à Mãe de Deus'), type: 'marker' },
      ],
    },
  ],
});

const missionarySequence = (t: Translate): PrayerSequence => ({
  id: 'missionary-chaplet',
  name: t('Terço Missionário'),
  description: t('Reze pelos cinco continentes oferecendo cada dezena por uma intenção missionária específica.'),
  sections: [
    {
      title: t('Abertura'),
      description: t('Sinal da Cruz, oração do Espírito Santo e um Pai-Nosso.'),
      beads: [
        { id: 'missionary-opening-cross', label: t('Sinal da Cruz'), type: 'marker' },
        { id: 'missionary-opening-holy-spirit', label: t('Vinde Espírito Santo'), prayer: 'vem-espirito-santo', type: 'large' },
        { id: 'missionary-opening-our-father', label: t('Pai-Nosso'), prayer: 'pater-noster', type: 'large' },
      ],
    },
    ...[
      { continent: 'África', color: 'verde' },
      { continent: 'Américas', color: 'vermelho' },
      { continent: 'Europa', color: 'branco' },
      { continent: 'Oceania', color: 'azul' },
      { continent: 'Ásia', color: 'amarelo' },
    ].map(({ continent, color }, index): PrayerSection => ({
      title: t('Dezena {number} — {continent}', { number: index + 1, continent: t(continent) }),
      description: t('Ofereça pelas missões na {continent}, lembrando o significado da cor {color}.', { continent: t(continent), color: t(color) }),
      beads: [
        {
          id: `missionary-decade-${index + 1}-our-father`,
          label: t('Pai-Nosso'),
          prayer: 'pater-noster',
          type: 'large',
        },
        ...Array.from({ length: 10 }, (_, beadIndex): PrayerBead => ({
          id: `missionary-decade-${index + 1}-hail-${beadIndex + 1}`,
          label: t('Ave-Maria {number}', { number: beadIndex + 1 }),
          prayer: 'ave-maria',
          type: 'small',
        })),
        {
          id: `missionary-decade-${index + 1}-glory`,
          label: t('Glória ao Pai'),
          prayer: 'gloria-patri',
          type: 'marker',
        },
      ],
    })),
    {
      title: t('Conclusão'),
      description: t('Reze a oração do Anjo Missionário e a bênção final.'),
      beads: [
        { id: 'missionary-closing-prayer', label: t('Oração Missionária'), type: 'marker' },
        { id: 'missionary-closing-blessing', label: t('Bênção final'), type: 'marker' },
      ],
    },
  ],
});

export const createMysterySetSequence = (set: MysterySet, language: Language) =>
  buildMysterySetSequence(set, translatorFor(language));

/** Every chaplet besides the daily one, which comes from createMysterySetSequence. */
export function createChaplets(language: Language): PrayerSequence[] {
  const t = translatorFor(language);
  return [
    rosarySequence(t),
    mercySequence(t),
    saintJosephSequence(t),
    immaculateHeartSequence(t),
    byzantineSequence(t),
    missionarySequence(t),
  ];
}

/** What the person can count, one counter for each kind of chaplet, named in Portuguese. */
export const ROSARY_COUNTERS: { id: string; name: string }[] = [
  { id: DAILY_CHAPLET, name: 'Santo Terço' },
  ...createChaplets(SOURCE_LANGUAGE).map(({ id, name }) => ({ id, name })),
];
