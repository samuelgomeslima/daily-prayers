import { ROSARY_MYSTERY_SETS, type MysterySet } from '@/constants/rosary';
import { DAILY_CHAPLET, FULL_ROSARY } from '@/utils/rosary-counters';

export type PrayerBead = {
  id: string;
  label: string;
  type: 'marker' | 'large' | 'small';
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

const createOpeningSection = (prefix: string): PrayerSection => ({
  title: 'Abertura — Método de São Luís Maria Grignion de Montfort',
  description:
    'Inicie com o Sinal da Cruz, invoque o Espírito Santo, ofereça o Rosário e reze o Credo, um Pai-Nosso e as três Ave-Marias pelas virtudes da fé, esperança e caridade.',
  beads: [
    { id: `${prefix}-opening-cross`, label: 'Sinal da Cruz', type: 'marker' },
    { id: `${prefix}-opening-come-holy-spirit`, label: 'Vinde, Espírito Santo', type: 'marker' },
    { id: `${prefix}-opening-offering`, label: 'Oferecimento do Rosário', type: 'marker' },
    { id: `${prefix}-opening-creed`, label: 'Credo dos Apóstolos', type: 'large' },
    { id: `${prefix}-opening-our-father`, label: 'Pai-Nosso', type: 'large' },
    { id: `${prefix}-opening-hail-faith`, label: 'Ave-Maria (Fé)', type: 'small' },
    { id: `${prefix}-opening-hail-hope`, label: 'Ave-Maria (Esperança)', type: 'small' },
    { id: `${prefix}-opening-hail-charity`, label: 'Ave-Maria (Caridade)', type: 'small' },
    { id: `${prefix}-opening-glory`, label: 'Glória ao Pai', type: 'marker' },
  ],
});

const createClosingSection = (prefix: string): PrayerSection => ({
  title: 'Conclusão — Consagração final de Montfort',
  description:
    'Finalize com a Salve Rainha, a oração de oferecimento recomendada por São Luís Maria e, se possível, a ladainha ou consagração final proposta por ele.',
  beads: [
    { id: `${prefix}-closing-hail-holy-queen`, label: 'Salve Rainha', type: 'marker' },
    { id: `${prefix}-closing-final-offering`, label: 'Oração de oferecimento final', type: 'marker' },
    { id: `${prefix}-closing-final-prayers`, label: 'Orações complementares', type: 'marker' },
  ],
});

const createDecadeBeads = (baseId: string, meditation: string): PrayerBead[] => [
  { id: `${baseId}-meditation`, label: 'Meditação', type: 'marker', text: meditation },
  { id: `${baseId}-our-father`, label: 'Pai-Nosso', type: 'large' },
  ...Array.from({ length: 10 }, (_, beadIndex): PrayerBead => ({
    id: `${baseId}-hail-${beadIndex + 1}`,
    label: `Ave-Maria ${beadIndex + 1}`,
    type: 'small',
  })),
  { id: `${baseId}-glory`, label: 'Glória ao Pai', type: 'marker' },
];

const createMysterySections = (set: MysterySet, prefix: string) =>
  set.mysteries.map((mystery, index) => {
    const orderNumber = index + 1;
    return {
      title: `${set.title} — Mistério ${orderNumber}`,
      subtitle: mystery.title,
      beads: createDecadeBeads(
        `${prefix}-${set.id}-mystery-${orderNumber}`,
        [mystery.meditation, mystery.offering, `Fruto espiritual: ${mystery.fruit}`].join('\n\n'),
      ),
    };
  });

export const rosarySequence: PrayerSequence = {
  id: FULL_ROSARY,
  name: 'Santo Rosário',
  description:
    'Reze o rosário dominicano segundo o método de São Luís Maria Grignion de Montfort, com as meditações e oferecimentos próprios de cada mistério.',
  sections: [
    createOpeningSection('rosary'),
    ...ROSARY_MYSTERY_SETS.flatMap((set) => createMysterySections(set, 'rosary')),
    createClosingSection('rosary'),
  ],
};

export const createMysterySetSequence = (set: MysterySet): PrayerSequence => ({
  id: `rosary-${set.id}`,
  name: `Santo Terço — ${set.title}`,
  description: `Reze o terço com os ${set.title}, propostos para ${set.days}, seguindo o método de São Luís Maria Grignion de Montfort.`,
  sections: [
    createOpeningSection(`rosary-${set.id}`),
    ...createMysterySections(set, `set-${set.id}`),
    createClosingSection(`rosary-${set.id}`),
  ],
});

const mercySequence: PrayerSequence = {
  id: 'divine-mercy-chaplet',
  name: 'Terço da Misericórdia',
  description: 'Use as contas do rosário para acompanhar as invocações da Divina Misericórdia.',
  sections: [
    {
      title: 'Abertura',
      description: 'Sinal da Cruz seguido de um Pai-Nosso, uma Ave-Maria e o Credo.',
      beads: [
        { id: 'mercy-opening-cross', label: 'Sinal da Cruz', type: 'marker' },
        { id: 'mercy-opening-our-father', label: 'Pai-Nosso', type: 'large' },
        { id: 'mercy-opening-hail-mary', label: 'Ave-Maria', type: 'small' },
        { id: 'mercy-opening-creed', label: 'Creio', type: 'large' },
      ],
    },
    ...Array.from({ length: 5 }, (_, index): PrayerSection => {
      const decadeNumber = index + 1;
      return {
        title: `Dezena ${decadeNumber}`,
        description:
          'No Pai-Nosso reze “Eterno Pai...” e nas dez contas pequenas repita “Pela sua dolorosa Paixão...”.',
        beads: [
          {
            id: `mercy-decade-${decadeNumber}-eternal-father`,
            label: 'Eterno Pai',
            type: 'large',
          },
          ...Array.from({ length: 10 }, (_, beadIndex): PrayerBead => ({
            id: `mercy-decade-${decadeNumber}-passion-${beadIndex + 1}`,
            label: `Paixão ${beadIndex + 1}`,
            type: 'small',
          })),
        ],
      };
    }),
    {
      title: 'Conclusão',
      description: 'Finalize com “Santo Deus” (três vezes) e as orações opcionais.',
      beads: [
        { id: 'mercy-closing-holy-god-1', label: 'Santo Deus 1', type: 'marker' },
        { id: 'mercy-closing-holy-god-2', label: 'Santo Deus 2', type: 'marker' },
        { id: 'mercy-closing-holy-god-3', label: 'Santo Deus 3', type: 'marker' },
        { id: 'mercy-closing-final-prayer', label: 'Oração final', type: 'marker' },
      ],
    },
  ],
};

const saintJosephSequence: PrayerSequence = {
  id: 'saint-joseph-chaplet',
  name: 'Terço de São José',
  description:
    'Recorde as virtudes do patrono da Igreja, pedindo sua intercessão paternal em cada conta.',
  sections: [
    {
      title: 'Abertura',
      description: 'Sinal da Cruz seguido de uma oração a São José e um Pai-Nosso.',
      beads: [
        { id: 'joseph-opening-cross', label: 'Sinal da Cruz', type: 'marker' },
        { id: 'joseph-opening-prayer', label: 'Oração a São José', type: 'large' },
        { id: 'joseph-opening-our-father', label: 'Pai-Nosso', type: 'large' },
      ],
    },
    ...Array.from({ length: 5 }, (_, index): PrayerSection => {
      const decadeNumber = index + 1;
      return {
        title: `Dezena ${decadeNumber}`,
        description:
          'No Pai-Nosso medite em São José e nas contas menores repita “São José, valei-nos!”.',
        beads: [
          {
            id: `joseph-decade-${decadeNumber}-our-father`,
            label: 'Pai-Nosso',
            type: 'large',
          },
          ...Array.from({ length: 10 }, (_, beadIndex): PrayerBead => ({
            id: `joseph-decade-${decadeNumber}-hail-${beadIndex + 1}`,
            label: `São José ${beadIndex + 1}`,
            type: 'small',
          })),
          {
            id: `joseph-decade-${decadeNumber}-glory`,
            label: 'Glória ao Pai',
            type: 'marker',
          },
        ],
      };
    }),
    {
      title: 'Conclusão',
      description: 'Reze o Lembrai-vos de São José e agradeça pela proteção recebida.',
      beads: [
        { id: 'joseph-closing-remember', label: 'Lembrai-vos', type: 'marker' },
        { id: 'joseph-closing-final-prayer', label: 'Agradecimento final', type: 'marker' },
      ],
    },
  ],
};

const immaculateHeartSequence: PrayerSequence = {
  id: 'immaculate-heart-chaplet',
  name: 'Terço do Imaculado Coração de Maria',
  description:
    'Consagre-se ao Imaculado Coração meditando sobre sua ternura materna e pedidos de reparação.',
  sections: [
    {
      title: 'Abertura',
      description: 'Inicie com o Sinal da Cruz, ato de consagração e um Pai-Nosso.',
      beads: [
        { id: 'immaculate-opening-cross', label: 'Sinal da Cruz', type: 'marker' },
        { id: 'immaculate-opening-consecration', label: 'Ato de Consagração', type: 'large' },
        { id: 'immaculate-opening-our-father', label: 'Pai-Nosso', type: 'large' },
      ],
    },
    ...Array.from({ length: 5 }, (_, index): PrayerSection => {
      const decadeNumber = index + 1;
      return {
        title: `Dezena ${decadeNumber}`,
        description:
          'Ofereça cada dezena em reparação ao Imaculado Coração rezando “Coração de Maria, intercedei por nós”.',
        beads: [
          {
            id: `immaculate-decade-${decadeNumber}-our-father`,
            label: 'Pai-Nosso',
            type: 'large',
          },
          ...Array.from({ length: 10 }, (_, beadIndex): PrayerBead => ({
            id: `immaculate-decade-${decadeNumber}-invocation-${beadIndex + 1}`,
            label: `Intercedei ${beadIndex + 1}`,
            type: 'small',
          })),
          {
            id: `immaculate-decade-${decadeNumber}-glory`,
            label: 'Glória ao Pai',
            type: 'marker',
          },
        ],
      };
    }),
    {
      title: 'Conclusão',
      description: 'Finalize com o Magnificat e a oração do Ângelus opcional.',
      beads: [
        { id: 'immaculate-closing-magnificat', label: 'Magnificat', type: 'marker' },
        { id: 'immaculate-closing-angelus', label: 'Ângelus', type: 'marker' },
      ],
    },
  ],
};

const byzantineSequence: PrayerSequence = {
  id: 'byzantine-chaplet',
  name: 'Terço Bizantino (Chotki)',
  description:
    'Percorra a corda de oração com a Oração de Jesus, marcando cada invocação compassada.',
  sections: [
    {
      title: 'Início',
      description: 'Sinal da Cruz oriental e invocações à Santíssima Trindade.',
      beads: [
        { id: 'byzantine-opening-cross', label: 'Sinal da Cruz', type: 'marker' },
        { id: 'byzantine-opening-trisagion', label: 'Triságion', type: 'large' },
      ],
    },
    ...Array.from({ length: 4 }, (_, segmentIndex): PrayerSection => {
      const segmentNumber = segmentIndex + 1;
      return {
        title: `Série ${segmentNumber}`,
        description:
          'Repita a Oração de Jesus em cada nó, mantendo o ritmo de respiração e a atenção no Nome.',
        beads: [
          ...Array.from({ length: 25 }, (_, beadIndex): PrayerBead => ({
            id: `byzantine-series-${segmentNumber}-jesus-prayer-${beadIndex + 1}`,
            label: `Oração de Jesus ${beadIndex + 1}`,
            type: 'small',
          })),
        ],
      };
    }),
    {
      title: 'Conclusão',
      description: 'Agradeça em silêncio e encerre com o Pai-Nosso e o Hino à Mãe de Deus.',
      beads: [
        { id: 'byzantine-closing-our-father', label: 'Pai-Nosso', type: 'large' },
        { id: 'byzantine-closing-theotokos', label: 'Hino à Mãe de Deus', type: 'marker' },
      ],
    },
  ],
};

const missionarySequence: PrayerSequence = {
  id: 'missionary-chaplet',
  name: 'Terço Missionário',
  description:
    'Reze pelos cinco continentes oferecendo cada dezena por uma intenção missionária específica.',
  sections: [
    {
      title: 'Abertura',
      description: 'Sinal da Cruz, oração do Espírito Santo e um Pai-Nosso.',
      beads: [
        { id: 'missionary-opening-cross', label: 'Sinal da Cruz', type: 'marker' },
        { id: 'missionary-opening-holy-spirit', label: 'Vinde Espírito Santo', type: 'large' },
        { id: 'missionary-opening-our-father', label: 'Pai-Nosso', type: 'large' },
      ],
    },
    ...[
      { continent: 'África', color: 'verde' },
      { continent: 'Américas', color: 'vermelho' },
      { continent: 'Europa', color: 'branco' },
      { continent: 'Oceania', color: 'azul' },
      { continent: 'Ásia', color: 'amarelo' },
    ].map(({ continent, color }, index): PrayerSection => ({
      title: `Dezena ${index + 1} — ${continent}`,
      description: `Ofereça pelas missões na ${continent}, lembrando o significado da cor ${color}.`,
      beads: [
        {
          id: `missionary-decade-${index + 1}-our-father`,
          label: 'Pai-Nosso',
          type: 'large',
        },
        ...Array.from({ length: 10 }, (_, beadIndex): PrayerBead => ({
          id: `missionary-decade-${index + 1}-hail-${beadIndex + 1}`,
          label: `Ave-Maria ${beadIndex + 1}`,
          type: 'small',
        })),
        {
          id: `missionary-decade-${index + 1}-glory`,
          label: 'Glória ao Pai',
          type: 'marker',
        },
      ],
    })),
    {
      title: 'Conclusão',
      description: 'Reze a oração do Anjo Missionário e a bênção final.',
      beads: [
        { id: 'missionary-closing-prayer', label: 'Oração Missionária', type: 'marker' },
        { id: 'missionary-closing-blessing', label: 'Bênção final', type: 'marker' },
      ],
    },
  ],
};

/** Every chaplet besides the daily one, which comes from createMysterySetSequence. */
export const CHAPLETS: PrayerSequence[] = [
  rosarySequence,
  mercySequence,
  saintJosephSequence,
  immaculateHeartSequence,
  byzantineSequence,
  missionarySequence,
];

/** What the person can count, one counter for each kind of chaplet. */
export const ROSARY_COUNTERS: { id: string; name: string }[] = [
  { id: DAILY_CHAPLET, name: 'Santo Terço' },
  ...CHAPLETS.map(({ id, name }) => ({ id, name })),
];
