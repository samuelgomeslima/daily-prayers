import { addDays } from '@/utils/life-plan';
import { easterOf } from '@/utils/liturgical-calendar';

/**
 * The novenas of the app. The ids are saved with the prayer marks and with the reminders of each
 * person, so they never change. The words of each novena are in novena-prayers.ts.
 */
export type Novena = {
  id: string;
  title: string;
  /** The feast that the novena prepares: a date of every year, "MM-DD", or days after Easter. */
  feast: { monthDay: string } | { daysAfterEaster: number };
};

export const NOVENA_LENGTH = 9;

export const NOVENAS: Novena[] = [
  { id: 'sao-jose', title: 'Novena a São José', feast: { monthDay: '03-19' } },
  { id: 'espirito-santo', title: 'Novena ao Espírito Santo', feast: { daysAfterEaster: 49 } },
  {
    id: 'sagrado-coracao',
    title: 'Novena ao Sagrado Coração de Jesus',
    feast: { daysAfterEaster: 68 },
  },
  { id: 'santo-antonio', title: 'Novena a Santo Antônio', feast: { monthDay: '06-13' } },
  {
    id: 'nossa-senhora-do-carmo',
    title: 'Novena a Nossa Senhora do Carmo',
    feast: { monthDay: '07-16' },
  },
  {
    id: 'assuncao',
    title: 'Novena da Assunção de Nossa Senhora',
    feast: { monthDay: '08-15' },
  },
  { id: 'sao-miguel', title: 'Novena a São Miguel Arcanjo', feast: { monthDay: '09-29' } },
  {
    id: 'santa-teresinha',
    title: 'Novena a Santa Teresinha',
    feast: { monthDay: '10-01' },
  },
  {
    id: 'anjo-da-guarda',
    title: 'Novena ao Anjo da Guarda',
    feast: { monthDay: '10-02' },
  },
  {
    id: 'nossa-senhora-aparecida',
    title: 'Novena a Nossa Senhora Aparecida',
    feast: { monthDay: '10-12' },
  },
  {
    id: 'imaculada-conceicao',
    title: 'Novena da Imaculada Conceição',
    feast: { monthDay: '12-08' },
  },
  { id: 'natal', title: 'Novena de Natal', feast: { monthDay: '12-25' } },
];

export type NovenaDates = { start: string; end: string; feast: string };

/** The nine days before the feast of a year. The last one is the eve. */
export function novenaDates({ feast }: Novena, year: number): NovenaDates {
  const day =
    'monthDay' in feast
      ? `${year}-${feast.monthDay}`
      : addDays(easterOf(year), feast.daysAfterEaster);
  return { start: addDays(day, -NOVENA_LENGTH), end: addDays(day, -1), feast: day };
}

/** The novena under way on a day, or the next one to start. */
export function nextNovenaDates(novena: Novena, today: string): NovenaDates {
  const year = Number(today.slice(0, 4));
  const dates = novenaDates(novena, year);
  return dates.end >= today ? dates : novenaDates(novena, year + 1);
}
