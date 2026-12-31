/** A piece of a novena: words of its own, or one of the prayers of constants/prayers.ts by id. */
export type NovenaPart = { title?: string } & (
  | { text: string; prayer?: never }
  | { prayer: string; text?: never }
);

export type NovenaText = {
  /** Where the words come from, shown at the end of the novena. */
  source: string;
  before: NovenaPart[];
  /** What changes from day to day, nine in all. Without it, every day has the same prayers. */
  days?: NovenaPart[];
  after: NovenaPart[];
};
