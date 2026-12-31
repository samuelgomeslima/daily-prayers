/** The day that a novena prepares: a date of every year, or a number of days after Easter. */
export type NovenaFeast = { month: number; day: number } | { easterOffset: number };

/**
 * The novenas of the app. The ids are saved with the prayer marks and with the reminders of each
 * person, so they never change. The words of each novena are in novena-prayers.
 */
export type Novena = {
  id: string;
  title: string;
  feast: NovenaFeast;
};

export const NOVENAS: Novena[] = [
  { id: 'saint-joseph', title: 'Novena a São José', feast: { month: 3, day: 19 } },
  { id: 'holy-spirit', title: 'Novena ao Espírito Santo', feast: { easterOffset: 49 } },
  {
    id: 'sacred-heart',
    title: 'Novena ao Sagrado Coração de Jesus',
    feast: { easterOffset: 68 },
  },
  { id: 'saint-anthony', title: 'Novena a Santo Antônio', feast: { month: 6, day: 13 } },
  {
    id: 'our-lady-of-mount-carmel',
    title: 'Novena a Nossa Senhora do Carmo',
    feast: { month: 7, day: 16 },
  },
  {
    id: 'assumption',
    title: 'Novena da Assunção de Nossa Senhora',
    feast: { month: 8, day: 15 },
  },
  { id: 'saint-michael', title: 'Novena a São Miguel Arcanjo', feast: { month: 9, day: 29 } },
  {
    id: 'saint-therese',
    title: 'Novena a Santa Teresinha',
    feast: { month: 10, day: 1 },
  },
  {
    id: 'guardian-angel',
    title: 'Novena ao Anjo da Guarda',
    feast: { month: 10, day: 2 },
  },
  {
    id: 'our-lady-of-aparecida',
    title: 'Novena a Nossa Senhora Aparecida',
    feast: { month: 10, day: 12 },
  },
  {
    id: 'immaculate-conception',
    title: 'Novena da Imaculada Conceição',
    feast: { month: 12, day: 8 },
  },
  { id: 'christmas', title: 'Novena de Natal', feast: { month: 12, day: 25 } },
];

/** What records, among the marks of the prayers, which of the nine days was read. */
export const novenaMark = (id: string, day: number) => `novena-${id}-${day}`;

export function readNovenaMark(mark: string): { novena: Novena; day: number } | undefined {
  const [, id, day] = /^novena-(.+)-([1-9])$/.exec(mark) ?? [];
  const novena = NOVENAS.find((other) => other.id === id);
  return novena && { novena, day: Number(day) };
}
