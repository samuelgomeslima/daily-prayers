import type { Practice, PracticeCategory, PracticeFrequency } from '@/utils/life-plan';

export const CATEGORY_LABELS: Record<PracticeCategory, string> = {
  prayer: 'Oração',
  reading: 'Leitura espiritual',
  sacrament: 'Sacramento',
  other: 'Outra',
};

export const FREQUENCY_LABELS: Record<PracticeFrequency, string> = {
  daily: 'Todo dia',
  weekly: 'Toda semana',
  monthly: 'Todo mês',
};

export type PracticeValues = Omit<Practice, 'id' | 'created_at'>;

export const EMPTY_PRACTICE: PracticeValues = {
  title: '',
  description: '',
  category: 'prayer',
  frequency: 'daily',
  weekdays: [],
  time_of_day: null,
  tracker: null,
};

/** Common practices, offered while the plan does not have them. */
export const SUGGESTED_PRACTICES: PracticeValues[] = [
  { ...EMPTY_PRACTICE, title: 'Oração da manhã', time_of_day: '07:00' },
  { ...EMPTY_PRACTICE, title: 'Leitura da Bíblia', category: 'reading' },
  { ...EMPTY_PRACTICE, title: 'Leitura espiritual', category: 'reading' },
  { ...EMPTY_PRACTICE, title: 'Meditação' },
  { ...EMPTY_PRACTICE, title: 'Angelus', time_of_day: '12:00' },
  { ...EMPTY_PRACTICE, title: 'Terço' },
  { ...EMPTY_PRACTICE, title: 'Terço da Misericórdia' },
  { ...EMPTY_PRACTICE, title: 'Santo Rosário' },
  { ...EMPTY_PRACTICE, title: 'Exame de consciência e oração da noite', time_of_day: '22:00' },
  {
    ...EMPTY_PRACTICE,
    title: 'Missa dominical',
    category: 'sacrament',
    frequency: 'weekly',
    weekdays: [0],
    tracker: 'mass',
  },
  { ...EMPTY_PRACTICE, title: 'Adoração ao Santíssimo', frequency: 'weekly' },
  { ...EMPTY_PRACTICE, title: 'Obra de misericórdia', category: 'other', frequency: 'weekly' },
  {
    ...EMPTY_PRACTICE,
    title: 'Confissão',
    category: 'sacrament',
    frequency: 'monthly',
    tracker: 'confession',
  },
  { ...EMPTY_PRACTICE, title: 'Direção espiritual', category: 'other', frequency: 'monthly' },
];
